import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, audit, getApiKey, getSession, rateLimitRequest, sameOrigin } from "@/lib/security";
import { hasApiKeyScope } from "@/lib/keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const inputSchema = z.object({
  prompt: z.string().trim().min(1).max(8000),
  maxNewTokens: z.number().int().min(1).max(512).default(128),
  temperature: z.number().min(0).max(1.5).default(0.2)
});

export async function POST(request: Request) {
  if (!(await sameOrigin(request))) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  const apiKey = await getApiKey(request);
  if (!session && !apiKey) return apiError("Sign in or provide a valid OPECLAX.AI API key to use ReplitLM", 401);
  if (!session && !hasApiKeyScope(apiKey?.scopes, "ai:execute")) {
    return apiError("This API key does not have the ai:execute scope required for ReplitLM", 403);
  }
  const actorId = session?.id ?? apiKey?.userId ?? null;
  if (!actorId) return apiError("Authentication required", 401);

  const limit = await rateLimitRequest(request, "replitlm:completion", 10);
  if (!limit.allowed) return apiError("Rate limit exceeded. Try again in one minute.", 429);

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) return apiError("Request body is too large", 413);
  const rawBody = await request.text();
  if (rawBody.length > 16_384) return apiError("Request body is too large", 413);
  let body: unknown;
  try { body = JSON.parse(rawBody); } catch { return apiError("Request body must be valid JSON", 400); }
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid prompt or generation settings", 400);

  const endpoint = process.env.REPLITLM_INFERENCE_URL?.replace(/\/$/, "");
  const token = process.env.REPLITLM_INFERENCE_TOKEN;
  if (!endpoint || !token) return apiError("ReplitLM inference is not configured on this deployment", 503);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);
  try {
    const upstream = await fetch(`${endpoint}/v1/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
      signal: controller.signal
    });
    if (!upstream.ok) {
      await upstream.body?.cancel();
      return apiError("ReplitLM inference service returned an error", 502);
    }
    const payload = await upstream.json().catch(() => null) as { text?: unknown; model?: unknown } | null;
    if (!payload || typeof payload.text !== "string" || payload.text.length > 100_000) {
      return apiError("Invalid response from ReplitLM inference service", 502);
    }
    await audit(actorId, "REPLITLM_COMPLETION", "model", "replit-code-v1-3b", {
      promptCharacters: parsed.data.prompt.length,
      maxNewTokens: parsed.data.maxNewTokens
    }).catch(() => undefined);
    return NextResponse.json({ text: payload.text, model: typeof payload.model === "string" ? payload.model : "replit-code-v1-3b" });
  } catch {
    return apiError("ReplitLM inference service is unavailable or timed out", 502);
  } finally {
    clearTimeout(timeout);
  }
}
