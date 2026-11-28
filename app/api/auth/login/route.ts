import { NextResponse } from "next/server";
import { z } from "zod";
import { compare } from "bcryptjs";
import { db } from "@/lib/db";
import { apiError, createSession, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";
const schema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) });

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid email or password", 400);
  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !await compare(parsed.data.password, user.passwordHash)) return apiError("Invalid email or password", 401);
  await createSession(user);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}