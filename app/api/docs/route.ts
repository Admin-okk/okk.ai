import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { apiError, audit, getSession, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";
const schema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  summary: z.string().max(300).default(""),
  content: z.string().min(1).max(100000),
  version: z.string().min(1).max(30).default("v1"),
  categorySlug: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT")
});

export async function GET() {
  const docs = await getDb().docPage.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, title: true, slug: true, summary: true, version: true, publishedAt: true, category: { select: { name: true, slug: true } } },
    orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }]
  });
  return NextResponse.json({ docs });
}

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return apiError("Administrator access required", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid documentation payload", 400);
  const category = await getDb().docCategory.findUnique({ where: { slug: parsed.data.categorySlug } });
  if (!category) return apiError("Documentation category not found", 404);
  const doc = await getDb().docPage.create({
    data: {
      title: parsed.data.title, slug: parsed.data.slug, summary: parsed.data.summary,
      content: parsed.data.content, version: parsed.data.version, status: parsed.data.status,
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
      categoryId: category.id, authorId: session.id
    }
  });
  await audit(session.id, "doc.created", "doc_page", doc.id, { slug: doc.slug, status: doc.status });
  return NextResponse.json({ doc: { id: doc.id, slug: doc.slug, status: doc.status } }, { status: 201 });
}