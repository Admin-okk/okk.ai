import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export async function GET() {
  let database: "ok" | "unavailable" = "unavailable";
  try { await getDb().$queryRaw`SELECT 1`; database = "ok"; } catch {}
  const ready = database === "ok" && Boolean(process.env.AUTH_SECRET) && Boolean(process.env.API_KEY_PEPPER);
  return NextResponse.json({
    service: "okk-developer-platform",
    status: ready ? "operational" : "degraded",
    checks: { database, authConfigured: Boolean(process.env.AUTH_SECRET), apiKeyPepperConfigured: Boolean(process.env.API_KEY_PEPPER) },
    timestamp: new Date().toISOString()
  }, { status: ready ? 200 : 503 });
}