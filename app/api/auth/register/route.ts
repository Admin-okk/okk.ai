import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { getDb } from "@/lib/db";
import { apiError, createSession, sameOrigin, audit, rateLimitRequest } from "@/lib/security";

export const runtime = "nodejs";
const schema = z.object({ email: z.string().email().max(254), password: z.string().min(12).max(128), name: z.string().trim().min(1).max(80).optional() });

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const throttle = await rateLimitRequest(request, "auth-register", 5);
  if (!throttle.allowed) return apiError("Registration rate limit exceeded. Try again in one minute.", 429);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Provide a valid email, password (12–128 characters), and optional name", 400);
  const email = parsed.data.email.toLowerCase();
  const existing = await getDb().user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return apiError("An account with this email already exists", 409);
  const passwordHash = await hash(parsed.data.password, 12);
  const user = await getDb().user.create({ data: { email, name: parsed.data.name, passwordHash } });
  await createSession(user);
  await audit(user.id, "account.created", "user", user.id);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } }, { status: 201 });
}