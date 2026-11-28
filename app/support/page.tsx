"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { supportCategories, supportItems } from "../../lib/support-catalog";

export default function SupportCenterPage() {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const filtered = useMemo(() => supportCategories.map((category) => ({
    ...category,
    items: category.items.filter((entry) => !normalized || [entry.title, entry.summary, category.title, ...entry.capabilities].join(" ").toLowerCase().includes(normalized))
  })).filter((category) => category.items.length), [normalized]);

  return <main className="shell support-page">
    <header className="topbar">
      <Link className="wordmark" href="/">OKK<span> / SUPPORT</span></Link>
      <nav><Link href="/docs">Documentation</Link><Link href="/dashboard">Dashboard</Link><Link href="/terminal">Terminal</Link></nav>
    </header>
    <section className="support-hero">
      <div className="eyebrow">HELP CENTER / DEVELOPER & OPERATIONS</div>
      <h1>How can we help?</h1>
      <p>Find product documentation, implementation guides, troubleshooting and support resources.</p>
      <label className="support-search">
        <span aria-hidden="true">⌕</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, guides, APIs and support..." aria-label="Search support content" />
        <kbd>SEARCH</kbd>
      </label>
      <div className="support-meta"><span>{supportItems.length} RESOURCES</span><span>{supportCategories.length} CATEGORIES</span><span>DOCUMENTATION CATALOGUE</span></div>
    </section>
    <section className="support-quick">
      <Link href="/support/ask-ai"><small>01 / AI ASSISTANT</small><strong>Ask AI</strong><span>Documentation-grounded answers ↗</span></Link>
      <Link href="/support/submit-a-case"><small>02 / SUPPORT</small><strong>Submit a case</strong><span>Create a trackable request ↗</span></Link>
      <Link href="/support/case-list"><small>03 / CASE MANAGEMENT</small><strong>My cases</strong><span>Open and resolved cases ↗</span></Link>
      <Link href="/support/ask-community"><small>04 / COMMUNITY</small><strong>Ask community</strong><span>Learn with other developers ↗</span></Link>
    </section>
    <section className="support-catalog">
      <div className="support-section-heading"><div><div className="eyebrow">KNOWLEDGE BASE</div><h2>Explore by category</h2></div><p>Every resource has a dedicated detail route and a defined implementation scope.</p></div>
      {filtered.length ? filtered.map((category) => <section className="support-category" id={category.slug} key={category.slug}>
        <div className="support-category-head"><div><h3>{category.title}</h3><p>{category.description}</p></div><span>{String(category.items.length).padStart(2, "0")} ITEMS</span></div>
        <div className="support-item-grid">{category.items.map((entry) => <Link className="support-item" href={`/support/${entry.slug}`} key={entry.slug}>
          <span className="support-item-arrow">↗</span><h4>{entry.title}</h4><p>{entry.summary}</p><small>EXPLORE RESOURCE</small>
        </Link>)}</div>
      </section>) : <div className="empty"><strong>No matching resources</strong><p>Try a product name, topic or a different search term.</p></div>}
    </section>
    <footer><span>OKK · SUPPORT CENTER</span><span>Preview information architecture · {supportItems.length} resources</span></footer>
  </main>;
}
