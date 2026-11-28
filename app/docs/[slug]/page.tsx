import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { builtInDocs } from "@/lib/docs-catalog";
import { resourceDocs } from "@/lib/docs-resources";
import AskOkk from "../ask-okk";

export const dynamic = "force-dynamic";

export default async function DocDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = await Promise.resolve().then(() => getDb().docPage.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: true }
  })).catch(() => null);
  const page = doc ?? builtInDocs.find((item) => item.slug === slug) ?? resourceDocs.find((item) => item.slug === slug);
  if (!page) notFound();
  return <main className="shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/docs">All docs</Link><Link href="/tools">Tools</Link><Link href="/dashboard">Dashboard</Link></nav></header>
    <article className="article">
      <div className="eyebrow">{page.category.name} / {page.version}</div>
      <h1>{page.title}</h1>
      <p className="lead">{page.summary}</p>
      <div className="markdown"><ReactMarkdown>{page.content}</ReactMarkdown></div>
      <nav className="docs-article-footer" aria-label="Documentation navigation"><Link href="/docs">← BACK TO RESOURCE LIBRARY</Link><span>OKK DOCS / {page.version}</span></nav>
    </article>
    <AskOkk />
    <footer><span>OKK · DOCUMENTATION</span><span>REVIEWED RESOURCES / V1</span></footer>
  </main>;
}
