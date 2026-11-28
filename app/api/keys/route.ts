import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { generateApiKey, hashApiKey } from "@/lib/keys";
import { apiError, audit, getSession, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";
const schema = z.object({ name: z.string().trim().min(1).max(80) });

export async function GET() {
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const keys = await getDb().apiKey.findMany({
    where: { userId: session.id },
    select: { id: true, name: true, prefix: true, scopes: true, rateLimitPerMinute: true, expiresAt: true, revokedAt: true, lastUsedAt: true, createdAt: true },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ keys });
}

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session) return apiError("Authentication required", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("A key name between 1 and 80 characters is required", 400);
  const generated = generateApiKey();
  const key = await getDb().apiKey.create({ data: { userId: session.id, name: parsed.data.name, prefix: generated.prefix, keyHash: hashApiKey(generated.raw), scopes: ["echo:write"] } });
  await audit(session.id, "api_key.created", "api_key", key.id, { prefix: key.prefix });
  return NextResponse.json({
    apiKey: generated.raw,
    key: { id: key.id, name: key.name, prefix: key.prefix, createdAt: key.createdAt, revokedAt: null }
  }, { status: 201 });
}
