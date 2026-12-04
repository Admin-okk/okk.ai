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
  return <main className="shell"><header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/">Home</Link><Link href="/community">Community</Link><Link href="/dashboard">Dashboard</Link></nav></header><section className="page-head"><div className="eyebrow">DOCUMENTATION / API REFERENCE</div><h1>Developer docs.</h1><p>Published guides and API contracts maintained by the OKK documentation service.</p></section>{unavailable ? <div className="notice">Cloudflare D1 is unavailable. Verify the Worker DB binding and D1 migration status.</div> : docs.length === 0 ? <div className="empty"><h2>No published documentation yet.</h2><p>Seed the initial catalogue or publish your first page from the admin API.</p></div> : <div className="doc-list">{docs.map(doc=><Link className="doc-row" key={doc.id} href={`/docs/${doc.slug}`}><small>{doc.category.name} · {doc.version}</small><h2>{doc.title}</h2><p>{doc.summary}</p><span>READ DOCUMENT ↗</span></Link>)}</div>}</main>;

  const publishedSlugs = new Set(docs.map((doc) => doc.slug));
  const catalog = [
    ...docs,
    ...builtInDocs.filter((item) => !publishedSlugs.has(item.slug)),
    ...resourceDocs.filter((item) => !publishedSlugs.has(item.slug))
  ];
  const categories = Array.from(new Map(catalog.map((doc) => [
    doc.category.slug ?? doc.category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    { slug: doc.category.slug ?? doc.category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: doc.category.name }
  ])).values());

  return <main className="shell">
    <section className="page-head docs-page-head">
      <div className="eyebrow">DOCUMENTATION / DEVELOPER RESOURCE HUB</div>
      <h1>Build with <em>clarity.</em></h1>
      <p>Technical guides, API references and implementation notes for building, integrating and operating with OPECLAX.AI.</p>
      <div className="docs-page-meta"><span>{catalog.length} DOCUMENTS</span><span>{categories.length} TOPICS</span><span>VERSIONED · V1</span></div>
    </section>

    {unavailable ? <div className="notice">Live documentation storage is unavailable. Showing the reviewed built-in resource catalogue.</div> : null}

    <section className="docs-start-section">
      <div className="docs-section-heading"><div><div className="eyebrow">START HERE</div><h2>Find your next step.</h2></div><p>Follow a practical path from your first request to a secure integration.</p></div>
      <div className="docs-start-grid">
        <Link className="docs-start-card" href="/docs/getting-started"><small>01 / FOUNDATION</small><strong>Getting started</strong><span>Set up your workspace and follow the safe delivery workflow ↗</span></Link>
        <Link className="docs-start-card" href="/docs/first-api-request"><small>02 / API QUICKSTART</small><strong>Make your first request</strong><span>Create a key and call the authenticated sandbox ↗</span></Link>
        <Link className="docs-start-card" href="/docs/nodejs-api-client"><small>03 / INTEGRATION</small><strong>Build with Node.js</strong><span>Connect a trusted server runtime to the OPECLAX.AI API ↗</span></Link>
      </div>
    </section>

    <AskOkk />

    <section className="docs-library-section" aria-labelledby="docs-library-title">
      <div className="docs-section-heading"><div><div className="eyebrow">RESOURCE LIBRARY</div><h2 id="docs-library-title">Explore the documentation.</h2></div><p>Browse by topic. Every article uses the same OPECLAX.AI Docs layout and reviewed Markdown renderer.</p></div>
      <nav className="docs-category-nav" aria-label="Documentation categories">
        {categories.map((category) => <a key={category.slug} href={"#topic-" + category.slug}>{category.name}<span>{catalog.filter((doc) => (doc.category.slug ?? doc.category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")) === category.slug).length}</span></a>)}
      </nav>
      {categories.map((category) => {
        const items = catalog.filter((doc) => (doc.category.slug ?? doc.category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")) === category.slug);
        return <section className="docs-topic" id={"topic-" + category.slug} key={category.slug}>
          <div className="docs-topic-heading"><h3>{category.name}</h3><span>{String(items.length).padStart(2, "0")} RESOURCES</span></div>
          <div className="docs-resource-grid">
            {items.map((doc) => <Link className="docs-resource-card" key={doc.id} href={"/docs/" + doc.slug}>
              <small>{doc.version} / {category.name}</small><strong>{doc.title}</strong><p>{doc.summary}</p><span>READ ARTICLE ↗</span>
            </Link>)}
          </div>
        </section>;
      })}
    </section>
    <footer><span>OPECLAX.AI · DOCUMENTATION</span><span>REVIEWED RESOURCES / V1</span></footer>
  </main>;
}
