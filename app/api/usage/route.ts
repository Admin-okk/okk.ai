import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: { message: "Authentication required" } }, { status: 401 });
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [total, recent, keys] = await Promise.all([
    db.apiUsage.count({ where: { userId: session.id } }),
    db.apiUsage.findMany({ where: { userId: session.id, occurredAt: { gte: since } }, select: { statusCode: true, latencyMs: true, occurredAt: true }, orderBy: { occurredAt: "desc" }, take: 100 }),
    db.apiKey.count({ where: { userId: session.id, revokedAt: null } })
  ]);
  const successful = recent.filter(x => x.statusCode < 400).length;
  const avgLatency = recent.length ? Math.round(recent.reduce((sum, x) => sum + x.latencyMs, 0) / recent.length) : 0;
  return NextResponse.json({ totalRequests: total, activeKeys: keys, last30Days: { requests: recent.length, successRate: recent.length ? Math.round(successful / recent.length * 100) : 100, averageLatencyMs: avgLatency } });
}