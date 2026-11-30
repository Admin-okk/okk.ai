import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { gatewayStatus } from "@/lib/ai/remote";

export const runtime = "nodejs";
export async function GET() {
  let database: "ok" | "unavailable" = "unavailable";
  try { await getDb().$queryRaw`SELECT 1`; database = "ok"; } catch {}
  const gateway = gatewayStatus();
  const authConfigured = Boolean(process.env.AUTH_SECRET);
  const apiKeyPepperConfigured = Boolean(process.env.API_KEY_PEPPER);
  const ready = database === "ok" && authConfigured && apiKeyPepperConfigured;

  return NextResponse.json({
    service: "opeclax-ai-platform",
    status: ready ? "operational" : "degraded",
    checks: {
      database,
      authConfigured,
      apiKeyPepperConfigured,
      aiGatewayEnabled: gateway.enabled,
      aiProvidersConfigured: gateway.providers.filter((provider) => provider.configured).map((provider) => provider.id)
    },
    timestamp: new Date().toISOString()
  }, { status: ready ? 200 : 503 });
}
