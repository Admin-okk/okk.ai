import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: { message: "Authentication required" } }, { status: 401 });
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const where = { userId: session.id, occurredAt: { gte: since } };
  const [totalRequests, requests30d, successful30d, latency, activeKeys] = await Promise.all([
    db.apiUsage.count({ where: { userId: session.id } }),
    db.apiUsage.count({ where }),
    db.apiUsage.count({ where: { ...where, statusCode: { lt: 400 } } }),
    db.apiUsage.aggregate({ where, _avg: { latencyMs: true } }),
    db.apiKey.count({ where: { userId: session.id, revokedAt: null } })
  ]);
  return NextResponse.json({
    totalRequests,
    activeKeys,
    last30Days: {
      requests: requests30d,
      successRate: requests30d ? Math.round(successful30d / requests30d * 100) : 100,
      averageLatencyMs: Math.round(latency._avg.latencyMs ?? 0)
    }
  });
}