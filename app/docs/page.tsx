import Link from "next/link";
import { getDb } from "@/lib/db";
import { builtInDocs } from "@/lib/docs-catalog";
import AskOkk from "./ask-okk";

export const dynamic = "force-dynamic";

export default async function DocsPage() {
  let docs: { id: string; title: string; slug: string; summary: string; version: string; category: { name: string } }[] = [];
  let unavailable = false;
  try {
    docs = await getDb().docPage.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, slug: true, summary: true, version: true, category: { select: { name: true } } },
      orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }]
    });
  } catch { unavailable = true; }
  const catalog = [...docs, ...builtInDocs.filter((item) => !docs.some((doc) => doc.slug === item.slug))];
  return <main className="shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/">Home</Link><Link href="/community">Community</Link><Link href="/dashboard">Dashboard</Link></nav></header>
    <section className="page-head"><div className="eyebrow">DOCUMENTATION / API REFERENCE</div><h1>Developer docs.</h1><p>Guides, tutorials and API contracts maintained by the OKK documentation service.</p></section>
    <AskOkk />
    {unavailable ? <div className="notice">Live documentation storage is unavailable. Showing the built-in documentation catalogue.</div> : null}
    <div className="doc-list">{catalog.map((doc) => <Link className="doc-row" key={doc.id} href={"/docs/" + doc.slug}><small>{doc.category.name} · {doc.version}</small><h2>{doc.title}</h2><p>{doc.summary}</p><span>READ DOCUMENT ↗</span></Link>)}</div>
  </main>;
}
