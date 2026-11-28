import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { getSession, sameOrigin, rateLimitRequest, audit, apiError } from "@/lib/security";
import {
  MCP_ALLOWED_METHODS, TWENTY_FIRST_MCP_ENDPOINT,
  requiresTwentyFirstApproval, validMcpRequest
} from "@/lib/integrations/21st-mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_BODY_BYTES = 64 * 1024;

async function authorize(request: Request, scope: string) {
  if (!await sameOrigin(request)) return { error: apiError("Cross-origin request rejected", 403) } as const;
  const session = await getSession();
  if (!session) return { error: apiError("Authentication required", 401) } as const;
  const throttle = await rateLimitRequest(request, scope, 30);
  if (!throttle.allowed) return { error: apiError("21st MCP rate limit exceeded", 429) } as const;
  const apiKey = process.env.TWENTY_FIRST_API_KEY;
  if (!apiKey) return { error: apiError("21st MCP is not configured. Add TWENTY_FIRST_API_KEY as an encrypted server-side secret.", 503) } as const;
  return { session, apiKey } as const;
}

function upstreamHeaders(request: Request, apiKey: string, accept = "application/json, text/event-stream") {
  const headers = new Headers({ accept, "x-api-key": apiKey });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  for (const name of ["mcp-protocol-version", "mcp-session-id", "last-event-id"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}

function relay(upstream: Response) {
  const headers = new Headers();
  for (const name of ["content-type", "mcp-session-id", "mcp-protocol-version", "www-authenticate"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("cache-control", "no-store");
  headers.set("x-content-type-options", "nosniff");
  return new Response(upstream.body, { status: upstream.status, headers });
}

export async function GET(request: Request) {
  const auth = await authorize(request, "integration-21st-mcp-stream");
  if ("error" in auth) return auth.error;
  if (!request.headers.get("accept")?.includes("text/event-stream")) {
    return apiError("MCP GET transport requires Accept: text/event-stream", 406);
  }
  try {
    const upstream = await fetch(TWENTY_FIRST_MCP_ENDPOINT, {
      method: "GET",
      headers: upstreamHeaders(request, auth.apiKey, "text/event-stream"),
      signal: AbortSignal.timeout(20_000)
    });
    await audit(auth.session.id, "integration.21st_mcp.stream", "integration", "21st-mcp", { upstreamStatus: upstream.status });
    return relay(upstream);
  } catch {
    await audit(auth.session.id, "integration.21st_mcp.unavailable", "integration", "21st-mcp", { transport: "GET" });
    return apiError("21st MCP event stream is unavailable or timed out", 502);
  }
}

async function verifyApprovalToken(token: string, userId: string, toolName: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || new TextEncoder().encode(secret).byteLength < 32) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      issuer: "okk", audience: "okk-21st-mcp"
    });
    return payload.sub === userId &&
      payload.purpose === "21st-mcp-tool-approval" &&
      payload.tool === toolName;
  } catch { return false; }
}

export async function POST(request: Request) {
  const auth = await authorize(request, "integration-21st-mcp");
  if ("error" in auth) return auth.error;

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return apiError("MCP request exceeds the 64 KB limit", 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return apiError("MCP request exceeds the 64 KB limit", 413);
  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return apiError("Invalid JSON-RPC request", 400); }
  if (!validMcpRequest(payload)) return apiError("Expected a JSON-RPC 2.0 request", 400);
  if (!MCP_ALLOWED_METHODS.has(payload.method)) return apiError("MCP method is not enabled by OKK", 403);

  if (requiresTwentyFirstApproval(payload.method, payload.params)) {
    const toolName = payload.params && typeof payload.params === "object"
      ? String((payload.params as { name?: unknown }).name || "") : "";
    const approvalToken = request.headers.get("x-okk-tool-approval") || "";
    if (!toolName || !await verifyApprovalToken(approvalToken, auth.session.id, toolName)) {
      return apiError("This tool requires a fresh, user-approved token from POST /api/integrations/21st/mcp/approval.", 428);
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(TWENTY_FIRST_MCP_ENDPOINT, {
      method: "POST",
      headers: upstreamHeaders(request, auth.apiKey),
      body: raw,
      signal: AbortSignal.timeout(20_000)
    });
  } catch {
    await audit(auth.session.id, "integration.21st_mcp.unavailable", "integration", "21st-mcp", { method: payload.method });
    return apiError("21st MCP upstream is unavailable or timed out", 502);
  }

  await audit(auth.session.id, "integration.21st_mcp.request", "integration", "21st-mcp", {
    method: payload.method,
    tool: payload.method === "tools/call" && payload.params && typeof payload.params === "object"
      ? String((payload.params as { name?: unknown }).name || "unknown").slice(0, 80) : undefined,
    upstreamStatus: upstream.status
  });
  return relay(upstream);
}

export async function DELETE(request: Request) {
  const auth = await authorize(request, "integration-21st-mcp-session");
  if ("error" in auth) return auth.error;
  const sessionId = request.headers.get("mcp-session-id");
  if (!sessionId) return apiError("MCP-Session-Id header is required to terminate a session", 400);
  try {
    const upstream = await fetch(TWENTY_FIRST_MCP_ENDPOINT, {
      method: "DELETE",
      headers: upstreamHeaders(request, auth.apiKey, "application/json"),
      signal: AbortSignal.timeout(20_000)
    });
    await audit(auth.session.id, "integration.21st_mcp.session_terminated", "integration", "21st-mcp", { upstreamStatus: upstream.status });
    return relay(upstream);
  } catch {
    return apiError("21st MCP session termination failed", 502);
  }
}
