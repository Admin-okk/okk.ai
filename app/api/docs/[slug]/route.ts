import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { apiError, audit, getSession, sameOrigin } from "@/lib/security";

const schema = z.object({
  title: z.string().trim().min(3).max(140).optional(),
  summary: z.string().max(300).optional(),
  content: z.string().min(1).max(100000).optional(),
  version: z.string().min(1).max(30).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET(_: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const doc = await getDb().docPage.findFirst({ where: { slug, status: "PUBLISHED" }, select: { title: true, slug: true, summary: true, content: true, version: true, publishedAt: true, category: { select: { name: true, slug: true } } } });
  if (!doc) return apiError("Documentation page not found", 404);
  return NextResponse.json({ doc });
}

export async function PATCH(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return apiError("Administrator access required", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) return apiError("Invalid documentation update", 400);
  const { slug } = await context.params;
  const existing = await getDb().docPage.findUnique({ where: { slug } });
  if (!existing) return apiError("Documentation page not found", 404);
  const status = parsed.data.status;
  const doc = await getDb().docPage.update({
    where: { slug },
    data: { ...parsed.data, publishedAt: status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : status ? null : undefined }
  });
  await audit(session.id, "doc.updated", "doc_page", doc.id, { slug, status: doc.status });
  return NextResponse.json({ doc: { id: doc.id, slug: doc.slug, status: doc.status } });
}

export async function DELETE(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return apiError("Administrator access required", 403);
  const { slug } = await context.params;
  const doc = await getDb().docPage.findUnique({ where: { slug }, select: { id: true } });
  if (!doc) return apiError("Documentation page not found", 404);
  await getDb().docPage.update({ where: { slug }, data: { status: "ARCHIVED", publishedAt: null } });
  await audit(session.id, "doc.archived", "doc_page", doc.id, { slug });
  return NextResponse.json({ ok: true });
}