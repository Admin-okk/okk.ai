import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { apiError, rateLimitRequest, sameOrigin } from "@/lib/security";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const schema = z.object({ prompt: z.string().trim().min(3).max(1200) });
const terms = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").match(/[a-z0-9_-]{2,}/g) ?? [];
export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Enter a question between 3 and 1,200 characters.", 400);
  let limit: { allowed: boolean };
  try { limit = await rateLimitRequest(request, "ask-okk", 8); }
  catch { return apiError("Ask OKK is not ready: check AUTH_SECRET and the D1 database binding.", 503); }
  if (!limit.allowed) return apiError("Question limit reached. Try again in one minute.", 429);
  let docs: Array<{ title: string; slug: string; summary: string; content: string; version: string; category: { name: string } }>;
  try {
    docs = await getDb().docPage.findMany({
      where: { status: "PUBLISHED" },
      select: { title: true, slug: true, summary: true, content: true, version: true, category: { select: { name: true } } },
      orderBy: { publishedAt: "desc" }, take: 40
    });
  } catch { return apiError("The documentation database is temporarily unavailable.", 503); }
  const query = [...new Set(terms(parsed.data.prompt))];
  const ranked = docs.map((doc) => {
    const title = terms(doc.title).join(" "), summary = terms(doc.summary).join(" "), body = terms(doc.content.slice(0, 16000)).join(" ");
    const score = query.reduce((sum, word) => sum + (title.includes(word) ? 8 : 0) + (summary.includes(word) ? 4 : 0) + (body.includes(word) ? 1 : 0), 0);
    return { doc, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  if (!ranked.length) return NextResponse.json({
    answer: "I couldn't find a published OKK article that directly answers this yet. Try a product name, API endpoint, error code, or workflow. Browse the Support Center for available help topics. I won't guess about unpublished features or account-specific state.",
    sources: [], mode: "documentation-search"
  });
  const sources = ranked.map(({ doc }) => ({ title: doc.title, slug: doc.slug, summary: doc.summary, category: doc.category.name }));
  const endpoint = process.env.REPLITLM_INFERENCE_URL?.replace(/\/$/, "");
  const token = process.env.REPLITLM_INFERENCE_TOKEN;
  if (endpoint && token) {
    const context = ranked.map(({ doc }) => "## " + doc.title + " [" + doc.category.name + ", " + doc.version + "]\n" + doc.summary + "\n" + doc.content.slice(0, 6500)).join("\n\n---\n\n");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const upstream = await fetch(endpoint + "/v1/completions", {
        method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + token },
        body: JSON.stringify({ prompt: "You are Ask OKK. Answer only from the published documentation context. Give concise actionable steps. If context is insufficient, say so and direct the user to Support Center. Never invent capabilities, account state, deployment status, prices or security guarantees.\n\nDOCS:\n" + context + "\n\nQUESTION:\n" + parsed.data.prompt + "\n\nANSWER:", maxNewTokens: 256, temperature: 0.2 }),
        cache: "no-store", signal: controller.signal
      });
      if (upstream.ok) {
        const payload = await upstream.json().catch(() => null) as { text?: unknown } | null;
        if (typeof payload?.text === "string" && payload.text.length <= 6000)
          return NextResponse.json({ answer: payload.text, sources, mode: "replitlm-rag" });
      }
    } catch { /* Use retrieval-only mode if inference is unavailable. */ }
    finally { clearTimeout(timeout); }
  }
  const answer = "I found published documentation pages that match your question:\n\n" +
    ranked.map(({ doc }) => "• " + doc.title + ": " + (doc.summary || doc.content.replace(/\s+/g, " ").slice(0, 300))).join("\n\n") +
    "\n\nOpen a source below for the complete guide. Generated answers become available after a verified ReplitLM inference endpoint is configured.";
  return NextResponse.json({ answer, sources, mode: "documentation-search" });
}
