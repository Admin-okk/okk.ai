import { NextResponse } from "next/server";
import { getSession, apiError } from "@/lib/security";
import { MCP_ALLOWED_METHODS, TWENTY_FIRST_MCP_ENDPOINT } from "@/lib/integrations/21st-mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    approvalRequiredForNonReadOnlyTools: true,
    status: configured ? "ready-to-connect" : "awaiting-server-secret"
  }, { headers: { "cache-control": "no-store" } });
}
