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
  return <main className="shell"><header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/">Home</Link><Link href="/community">Community</Link><Link href="/dashboard">Dashboard</Link></nav></header><section className="page-head"><div className="eyebrow">DOCUMENTATION / API REFERENCE</div><h1>Developer docs.</h1><p>Published guides and API contracts maintained by the OKK documentation service.</p></section>{unavailable ? <div className="notice">Cloudflare D1 is unavailable. Verify the Worker DB binding and D1 migration status.</div> : docs.length === 0 ? <div className="empty"><h2>No published documentation yet.</h2><p>Seed the initial catalogue or publish your first page from the admin API.</p></div> : <div className="doc-list">{docs.map(doc=><Link className="doc-row" key={doc.id} href={`/docs/${doc.slug}`}><small>{doc.category.name} · {doc.version}</small><h2>{doc.title}</h2><p>{doc.summary}</p><span>READ DOCUMENT ↗</span></Link>)}</div>}</main>;
}
