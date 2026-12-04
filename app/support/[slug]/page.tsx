import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupportItem, supportItems } from "../../../lib/support-catalog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return supportItems.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = getSupportItem(slug);
  if (!entry) return { title: "Resource not found" };
  return {
    title: entry.title,
    description: entry.summary,
    alternates: { canonical: `/support/${entry.slug}` },
    openGraph: { title: `${entry.title} · OKK Support`, description: entry.summary, type: "article" }
  };
}

export default async function SupportDetailPage({ params }: Props) {
  const { slug } = await params;
  const entry = getSupportItem(slug);
  if (!entry) notFound();

  return <main className="shell support-detail-page">
    <header className="topbar">
      <Link className="wordmark" href="/">OKK<span> / SUPPORT</span></Link>
      <nav><Link href="/support">All resources</Link><Link href="/docs">Documentation</Link><Link href="/dashboard">Dashboard</Link></nav>
    </header>
    <nav className="support-breadcrumb" aria-label="Breadcrumb">
      <Link href="/support">Support Center</Link><span aria-hidden="true">/</span>
      <Link href={`/support#${entry.categorySlug}`}>{entry.category}</Link><span aria-hidden="true">/</span>
      <span aria-current="page">{entry.title}</span>
    </nav>
    <article className="support-detail">
      <div className="eyebrow">{entry.category.toUpperCase()} / RESOURCE</div>
      <h1>{entry.title}</h1>
      <p className="support-detail-lead">{entry.summary}</p>
      <div className="support-detail-layout">
        <section className="support-detail-content">
          <h2 id="overview">Overview</h2>
          <p>{entry.summary} This guide is the entry point for the topic. Confirm account permissions, service availability and environment scope before changing production configuration.</p>
          <h2 id="capabilities">Topics covered</h2>
          <ul>{entry.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul>
          <h2 id="workflow">Recommended workflow</h2>
          <ol>
            <li>Review prerequisites, account permissions and the current service configuration.</li>
            <li>Reproduce the issue or validate the intended change in a non-production environment.</li>
            <li>Apply the smallest reversible change and record the configuration before and after.</li>
            <li>Verify expected behavior, inspect logs and metrics, and document the outcome.</li>
            <li>Escalate with timestamps, request identifiers and sanitized evidence if the issue remains.</li>
          </ol>
          <div className="support-notice"><strong>Content status: implementation guide scaffold</strong><p>This page provides a consistent operational checklist. Product-specific procedures, account data, billing records and live support integrations must be added and reviewed before being treated as authoritative.</p></div>
          <h2 id="related">Related support</h2>
          <p>For account-specific help, submit a support request with the affected product, impact, time window and sanitized diagnostics. Never include passwords, API tokens, private keys or payment-card data.</p>
          <div className="actions"><Link className="button primary" href="/support/submit-a-case">Submit a case</Link><Link className="button" href="/support">Browse all resources</Link></div>
        </section>
        <aside className="support-detail-aside" aria-label="On this page">
          <small>ON THIS PAGE</small><a href="#overview">Overview</a><a href="#capabilities">Topics covered</a><a href="#workflow">Recommended workflow</a><a href="#related">Related support</a>
          <hr/><small>MORE IN {entry.category.toUpperCase()}</small>
          {supportItems.filter((item) => item.categorySlug === entry.categorySlug && item.slug !== entry.slug).slice(0, 5).map((item) => <Link key={item.slug} href={`/support/${item.slug}`}>{item.title} ↗</Link>)}
        </aside>
      </div>
    </article>
    <footer><span>OKK · SUPPORT CENTER</span><span>Resource detail · Preview content</span></footer>
  </main>;
}
