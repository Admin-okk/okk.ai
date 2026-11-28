import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { z } from "zod";
import { getSession, sameOrigin, rateLimitRequest, audit, apiError } from "@/lib/security";

export const runtime = "nodejs";
const schema = z.object({ toolName: z.string().trim().min(1).max(100).regex(/^[a-zA-Z0-9_.:-]+$/) });

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const throttle = await rateLimitRequest(request, "integration-21st-mcp-approval", 10);
  if (!throttle.allowed) return apiError("Approval request rate limit exceeded", 429);
  const secret = process.env.AUTH_SECRET;
  if (!secret || new TextEncoder().encode(secret).byteLength < 32) return apiError("Approval signing is not configured", 503);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("A valid MCP toolName is required", 400);
  const approvalToken = await new SignJWT({ tool: parsed.data.toolName, purpose: "21st-mcp-tool-approval" })
    .setProtectedHeader({ alg: "HS256" }).setIssuer("okk").setAudience("okk-21st-mcp")
    .setSubject(session.id).setIssuedAt().setExpirationTime("2m")
    .sign(new TextEncoder().encode(secret));
  await audit(session.id, "integration.21st_mcp.tool_approval_issued", "integration", "21st-mcp", { tool: parsed.data.toolName });
  return NextResponse.json({ approvalToken, toolName: parsed.data.toolName, expiresInSeconds: 120 }, {
    headers: { "cache-control": "no-store" }
  });
}
