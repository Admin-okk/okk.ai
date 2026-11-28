import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const COOKIE_NAME = "okk_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function authKey() {
  const value = process.env.AUTH_SECRET;
  if (!value || Buffer.byteLength(value) < 32) throw new Error("AUTH_SECRET must contain at least 32 bytes");
  return new TextEncoder().encode(value);
}

export async function createSession(user: { id: string; email: string; role: string }) {
  const token = await new SignJWT({ email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(authKey());
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS
  });
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, authKey());
    if (!payload.sub) return null;
    return { id: payload.sub, email: String(payload.email ?? ""), role: String(payload.role ?? "DEVELOPER") };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session) return null;
  return db.user.findUnique({ where: { id: session.id }, select: { id: true, email: true, name: true, role: true } });
}

export async function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const configured = process.env.APP_ORIGIN;
  const requestUrl = new URL(request.url);
  const expected = configured ? new URL(configured).origin : requestUrl.origin;
  return origin === expected;
}

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: { message } }, { status });
}

export function generateApiKey() {
  const secret = randomBytes(32).toString("base64url");
  return { raw: `okk_live_${secret}`, prefix: `okk_live_${secret.slice(0, 8)}` };
}

export function hashApiKey(raw: string) {
  const pepper = process.env.API_KEY_PEPPER;
  if (!pepper || Buffer.byteLength(pepper) < 32) throw new Error("API_KEY_PEPPER must contain at least 32 bytes");
  return createHmac("sha256", pepper).update(raw).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function getApiKey(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  const match = /^Bearer (okk_live_[A-Za-z0-9_-]{32,})$/.exec(auth);
  if (!match) return null;
  const keyHash = hashApiKey(match[1]);
  const key = await db.apiKey.findUnique({ where: { keyHash } });
  if (!key || key.revokedAt || (key.expiresAt && key.expiresAt <= new Date())) return null;
  return key;
}

export async function rateLimit(bucketKey: string, limit: number) {
  const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000);
  const bucket = await db.rateLimitBucket.upsert({
    where: { bucketKey_windowStart: { bucketKey, windowStart } },
    create: { bucketKey, windowStart, count: 1 },
    update: { count: { increment: 1 } }
  });
  return { allowed: bucket.count <= limit, remaining: Math.max(0, limit - bucket.count), resetAt: new Date(windowStart.getTime() + 60_000) };
}

export async function audit(actorId: string | null, action: string, targetType: string, targetId?: string, metadata: Record<string, unknown> = {}) {
  await db.auditEvent.create({
    data: { actorId, action, targetType, targetId, metadata: JSON.parse(JSON.stringify(metadata)) }
  });
}

export async function requestId() {
  const h = await headers();
  return h.get("x-request-id") ?? `req_${randomBytes(12).toString("hex")}`;
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}