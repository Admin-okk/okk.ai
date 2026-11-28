import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { apiError, audit, getSession, sameOrigin } from "@/lib/security";

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const { id } = await context.params;
  const key = await getDb().apiKey.findFirst({ where: { id, userId: session.id } });
  if (!key) return apiError("API key not found", 404);
  if (!key.revokedAt) await getDb().apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
  await audit(session.id, "api_key.revoked", "api_key", id);
  return NextResponse.json({ ok: true });
}