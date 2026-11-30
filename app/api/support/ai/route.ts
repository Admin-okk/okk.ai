import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { builtInDocs } from "@/lib/docs-catalog";
import { apiError, rateLimitRequest, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ prompt: z.string().trim().min(3).max(1200) });
type Doc = { title: string; slug: string; summary: string; content: string; version: string; category: { name: string } };
const words = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").match(/[a-z0-9_-]{2,}/g) ?? [];

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Enter a question between 3 and 1,200 characters.", 400);

  try {
    const limit = await rateLimitRequest(request, "ask-okk", 8);
    if (!limit.allowed) return apiError("Question limit reached. Try again in one minute.", 429);
  } catch {
    return apiError("Ask OPECLAX.AI needs the D1 database and AUTH_SECRET configured.", 503);
  }

  let liveDocs: Doc[] = [];
  try {
    liveDocs = await getDb().docPage.findMany({
      where: { status: "PUBLISHED" },
      select: { title: true, slug: true, summary: true, content: true, version: true, category: { select: { name: true } } },
      orderBy: { publishedAt: "desc" },
      take: 40
    });
  } catch {
    // Keep reviewed built-in docs available if live publishing storage is unavailable.
  }

  const docs: Doc[] = [
    ...liveDocs,
    ...builtInDocs.filter((item) => !liveDocs.some((doc) => doc.slug === item.slug))
  ];
  const query = [...new Set(words(parsed.data.prompt))];
  const ranked = docs.map((doc) => {
    const title = words(doc.title).join(" ");
    const summary = words(doc.summary).join(" ");
    const body = words(doc.content.slice(0, 12000)).join(" ");
    const score = query.reduce((sum, word) =>
      sum + (title.includes(word) ? 8 : 0) + (summary.includes(word) ? 4 : 0) + (body.includes(word) ? 1 : 0), 0);
    return { doc, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);

  if (!ranked.length) return NextResponse.json({
    answer: "I couldn't find a reviewed OPECLAX.AI article that answers this yet. Try a product name, API endpoint, error code or workflow. I won't guess about unpublished features or account-specific state.",
    sources: [],
    mode: "documentation-search"
  });

  const sources = ranked.map(({ doc }) => ({
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary,
    category: doc.category.name
  }));
  const answer = "I found these OPECLAX.AI documentation pages that best match your question:\n\n" +
    ranked.map(({ doc }) => "- " + doc.title + ": " + doc.summary).join("\n\n") +
    "\n\nOpen a source below to read the full guide. Ask OPECLAX.AI currently uses retrieval-only mode; it does not generate or guess answers.";
  return NextResponse.json({ answer, sources, mode: "documentation-search" });
}
