import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { builtInDocs } from "@/lib/docs-catalog";
import AskOkk from "../ask-okk";

export const dynamic = "force-dynamic";

export default async function DocDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let doc = null;
  try {
    doc = await getDb().docPage.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: { category: true }
    });
  } catch {
    // Use built-in docs when D1 is unavailable.
  }
  const page = doc ?? builtInDocs.find((item) => item.slug === slug);
  if (!page) notFound();
  return <main className="shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/docs">All docs</Link><Link href="/dashboard">Dashboard</Link></nav></header>
    <article className="article"><div className="eyebrow">{page.category.name} / {page.version}</div><h1>{page.title}</h1><p className="lead">{page.summary}</p><div className="markdown"><ReactMarkdown>{page.content}</ReactMarkdown></div></article>
    <AskOkk />
  </main>;
}
