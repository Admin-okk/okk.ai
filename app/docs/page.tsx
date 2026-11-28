import Link from "next/link";
import { getDb } from "@/lib/db";
import { builtInDocs } from "@/lib/docs-catalog";
import { resourceDocs } from "@/lib/docs-resources";
import AskOkk from "./ask-okk";

export const dynamic = "force-dynamic";

export default async function DocsPage() {
  let docs: { id: string; title: string; slug: string; summary: string; version: string; category: { name: string; slug?: string } }[] = [];
  let unavailable = false;
  try {
    docs = await getDb().docPage.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, slug: true, summary: true, version: true, category: { select: { name: true, slug: true } } },
      orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }]
    });
  } catch { unavailable = true; }
  const findDoc = (pattern: RegExp) => docs.find((doc) => pattern.test(`${doc.title} ${doc.slug}`));
  const featured = [
    { number: "01", icon: "↗", title: "Getting started", detail: "Set up a local environment and make your first request.", doc: findDoc(/getting[- ]started|quickstart|quick-start/i) },
    { number: "02", icon: "⌘", title: "Architecture", detail: "Understand the Worker, D1 and request lifecycle.", href: "/docs/architecture" },
    { number: "03", icon: "◇", title: "Security", detail: "Sessions, API keys, secrets and application boundaries.", doc: findDoc(/security|auth/i) },
    { number: "04", icon: "◎", title: "Preview verification", detail: "Validate builds, health checks and Preview behaviour.", doc: findDoc(/preview|verification|health/i) }
  ];
  return <main className="shell docs-shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/">Home</Link><Link href="/docs/architecture">Architecture</Link><Link href="/community">Community</Link><Link href="/dashboard">Dashboard</Link></nav></header>
    <section className="docs-index-hero"><div className="eyebrow">DOCUMENTATION / DEVELOPER HANDBOOK</div><h1>Learn by <em>building.</em></h1><p>Practical guides to understand OKK, run it locally, connect its APIs and verify each environment.</p><div className="docs-index-meta"><span>{docs.length} PUBLISHED GUIDES</span><span>WORKER + D1</span><span>OPEN DOCUMENTATION</span></div></section>
    <section className="docs-featured"><div className="docs-section-heading"><div><div className="eyebrow">START HERE</div><h2>Choose your next step.</h2></div><p>Each guide is designed around a concrete outcome, with code examples and clear environment boundaries.</p></div><div className="docs-card-grid">{featured.map((item) => <Link className="docs-feature-card" key={item.number} href={item.href || (item.doc ? `/docs/${item.doc.slug}` : "#published-guides")}><div className="docs-feature-top"><small>{item.number} / GUIDE</small><span>{item.icon}</span></div><h3>{item.title}</h3><p>{item.detail}</p><b>{item.doc || item.href ? "OPEN GUIDE ↗" : "BROWSE PUBLISHED GUIDES ↓"}</b></Link>)}</div></section>
    <section className="docs-published" id="published-guides"><div className="docs-section-heading"><div><div className="eyebrow">LIBRARY</div><h2>Published documentation.</h2></div><p>Guides are served from the OKK documentation catalogue.</p></div>
      {unavailable ? <div className="notice">The documentation database is unavailable. Check the Worker DB binding and migration status.</div> : docs.length === 0 ? <div className="empty"><h2>No published guides yet.</h2><p>Publish a page from the documentation catalogue to make it available here.</p></div> : <div className="doc-list">{docs.map((doc) => <Link className="doc-row" key={doc.id} href={`/docs/${doc.slug}`}><small>{doc.category.name} · {doc.version}</small><h2>{doc.title}</h2><p>{doc.summary}</p><span>READ GUIDE ↗</span></Link>)}</div>}
    </section>
    <footer><span>OKK · DEVELOPER DOCUMENTATION</span><span>Build with clarity.</span></footer>
  </main>;
}
