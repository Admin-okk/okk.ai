import { NextResponse } from "next/server";
import { getSession, sameOrigin, rateLimitRequest, audit, apiError } from "@/lib/security";
import {
  MCP_ALLOWED_METHODS, TWENTY_FIRST_MCP_ENDPOINT,
  requiresTwentyFirstApproval, validMcpRequest
} from "@/lib/integrations/21st-mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_BODY_BYTES = 64 * 1024;

export async function GET() {
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const configured = Boolean(process.env.TWENTY_FIRST_API_KEY);
  return NextResponse.json({
    provider: "21st-mcp",
    endpoint: TWENTY_FIRST_MCP_ENDPOINT,
    configured,
    authenticated: true,
    transport: "streamable-http",
    supportedMethods: [...MCP_ALLOWED_METHODS],
    approvalRequiredForToolCalls: true,
    status: configured ? "ready-to-connect" : "awaiting-server-secret"
  });
}

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const throttle = await rateLimitRequest(request, "integration-21st-mcp", 30);
  if (!throttle.allowed) return apiError("21st MCP rate limit exceeded", 429);
  const apiKey = process.env.TWENTY_FIRST_API_KEY;
  if (!apiKey) return apiError("21st MCP is not configured. Add TWENTY_FIRST_API_KEY as an encrypted server-side secret.", 503);

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return apiError("MCP request exceeds the 64 KB limit", 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return apiError("MCP request exceeds the 64 KB limit", 413);
  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return apiError("Invalid JSON-RPC request", 400); }
  if (!validMcpRequest(payload)) return apiError("Expected a JSON-RPC 2.0 request", 400);
  if (!MCP_ALLOWED_METHODS.has(payload.method)) return apiError("MCP method is not enabled by OKK", 403);

  const approved = request.headers.get("x-okk-tool-approval") === "confirmed";
  if (requiresTwentyFirstApproval(payload.method, payload.params) && !approved) {
    return apiError("This tool may generate, modify or publish content. Retry only after explicit user approval with x-okk-tool-approval: confirmed.", 428);
  }

  const headers = new Headers({
    "content-type": "application/json",
    "accept": request.headers.get("accept")?.includes("text/event-stream")
      ? "application/json, text/event-stream" : "application/json, text/event-stream",
    "x-api-key": apiKey
  });
  for (const name of ["mcp-protocol-version", "mcp-session-id", "last-event-id"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  let upstream: Response;
  try {
    upstream = await fetch(TWENTY_FIRST_MCP_ENDPOINT, {
      method: "POST", headers, body: raw, signal: AbortSignal.timeout(20_000)
    });
  } catch {
    await audit(session.id, "integration.21st_mcp.unavailable", "integration", "21st-mcp", { method: payload.method });
    return apiError("21st MCP upstream is unavailable or timed out", 502);
  }

  await audit(session.id, "integration.21st_mcp.request", "integration", "21st-mcp", {
    method: payload.method,
    tool: payload.method === "tools/call" && payload.params && typeof payload.params === "object"
      ? String((payload.params as { name?: unknown }).name || "unknown").slice(0, 80) : undefined,
    upstreamStatus: upstream.status
  });

  const responseHeaders = new Headers();
  for (const name of ["content-type", "cache-control", "mcp-session-id", "mcp-protocol-version", "www-authenticate"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  responseHeaders.set("cache-control", "no-store");
  responseHeaders.set("x-content-type-options", "nosniff");
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}
