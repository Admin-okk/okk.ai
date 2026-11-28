import { NextResponse } from "next/server";
import { createTwentyFirstApprovalToken } from "@/lib/integrations/21st-approval";
import { z } from "zod";
import { getSession, sameOrigin, rateLimitRequest, audit, apiError } from "@/lib/security";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 2 * 1024;
const schema = z.object({ toolName: z.string().trim().min(1).max(100).regex(/^[a-zA-Z0-9_.:-]+$/) });

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const throttle = await rateLimitRequest(request, "integration-21st-mcp-approval", 10);
  if (!throttle.allowed) return apiError("Approval request rate limit exceeded", 429);
  const secret = process.env.AUTH_SECRET;
  if (!secret || new TextEncoder().encode(secret).byteLength < 32) return apiError("Approval signing is not configured", 503);

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return apiError("Approval request exceeds the 2 KB limit", 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return apiError("Approval request exceeds the 2 KB limit", 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return apiError("Invalid JSON body", 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("A valid MCP toolName is required", 400);

  const approvalToken = await createTwentyFirstApprovalToken(secret, session.id, parsed.data.toolName);
  await audit(session.id, "integration.21st_mcp.tool_approval_issued", "integration", "21st-mcp", { tool: parsed.data.toolName });
  return NextResponse.json({ approvalToken, toolName: parsed.data.toolName, expiresInSeconds: 120 }, {
    headers: { "cache-control": "no-store" }
  });
}
