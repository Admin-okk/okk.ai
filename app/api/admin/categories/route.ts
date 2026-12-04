import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { apiError, audit, getSession, sameOrigin } from "@/lib/security";

const schema = z.object({ name: z.string().trim().min(2).max(80), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80), sortOrder: z.number().int().min(0).max(10000).default(0) });

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return apiError("Administrator access required", 403);
  const categories = await getDb().docCategory.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected", 403);
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return apiError("Administrator access required", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid category payload", 400);
  const category = await getDb().docCategory.create({ data: parsed.data });
  await audit(session.id, "doc_category.created", "doc_category", category.id, { slug: category.slug });
  return NextResponse.json({ category }, { status: 201 });
}