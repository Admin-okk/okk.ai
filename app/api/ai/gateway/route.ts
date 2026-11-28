import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, getSession, rateLimitRequest, sameOrigin } from "@/lib/security";
import { executeUnifiedAI, gatewayStatus } from "@/lib/ai/remote";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  provider: z.enum(["auto", "fusion", "openai", "claude", "codex"]).default("auto"),
  task: z.enum(["chat", "code", "reasoning", "writing"]).default("chat"),
  prompt: z.string().trim().min(3).max(6000),
  system: z.string().trim().max(1200).optional()
});

export async function GET() { return NextResponse.json(gatewayStatus()); }

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected.", 403);
  if (!await getSession()) return apiError("Sign in to run billable remote AI requests. Preview viewing remains public.", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Enter a prompt between 3 and 6,000 characters.", 400);
  try {
    const limit = await rateLimitRequest(request, "opclax-ai-gateway", 5);
    if (!limit.allowed) return apiError("Preview AI request limit reached. Try again in one minute.", 429);
  } catch {
    return apiError("Preview AI rate limiting is unavailable. Configure the Preview D1 database and AUTH_SECRET.", 503);
  }
  try {
    const result = await executeUnifiedAI(parsed.data);
    return NextResponse.json({ ...result, routedBy: "OPCLAX.AI" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI request failed.";
    const status = message.includes("disabled") || message.includes("not configured") || message.includes("No remote provider") ? 503
      : message.includes("(429)") ? 429 : 502;
    return apiError(message, status);
  }
}
