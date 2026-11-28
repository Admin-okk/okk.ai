import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupportItem, supportItems } from "../../../lib/support-catalog";

export function generateStaticParams() {
  return supportItems.map((entry) => ({ slug: entry.slug }));
}

export default async function SupportDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getSupportItem(slug);
  if (!entry) notFound();

  return <main className="shell support-detail-page">
    <header className="topbar">
      <Link className="wordmark" href="/">OKK<span> / SUPPORT</span></Link>
      <nav><Link href="/support">All resources</Link><Link href="/docs">Documentation</Link><Link href="/dashboard">Dashboard</Link></nav>
    </header>
    <div className="support-breadcrumb"><Link href="/support">Support Center</Link><span>/</span><span>{entry.category}</span><span>/</span><strong>{entry.title}</strong></div>
    <article className="support-detail">
      <div className="eyebrow">{entry.category.toUpperCase()} / RESOURCE</div>
      <h1>{entry.title}</h1>
      <p className="support-detail-lead">{entry.summary}</p>
      <div className="support-detail-layout">
        <section className="support-detail-content">
          <h2 id="overview">Overview</h2>
          <p>This resource is part of the OKK Support Center information architecture. The production workflow will connect this page to reviewed documentation, product APIs and account-aware support where those integrations are available.</p>
          <h2 id="capabilities">What this area will include</h2>
          <ul>{entry.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul>
          <div className="support-notice"><strong>Implementation status: planned</strong><p>This route establishes the navigation and content contract. It does not claim access to Cloudflare account data, billing records, live incidents or a real support queue.</p></div>
          <h2 id="related">Related support</h2>
          <p>Use the support workflows to provide context and request assistance. Do not include passwords, API secrets or private keys in case descriptions.</p>
          <div className="actions"><Link className="button primary" href="/support/submit-a-case">Submit a case</Link><Link className="button" href="/support">Browse all resources</Link></div>
        </section>
        <aside className="support-detail-aside"><small>IN THIS RESOURCE</small><a href="#overview">Overview</a><a href="#capabilities">Capabilities</a><a href="#related">Related support</a><hr/><small>MORE IN {entry.category.toUpperCase()}</small>{supportItems.filter((item) => item.categorySlug === entry.categorySlug && item.slug !== entry.slug).slice(0, 5).map((item) => <Link key={item.slug} href={`/support/${item.slug}`}>{item.title} ↗</Link>)}</aside>
      </div>
    </article>
    <footer><span>OKK · SUPPORT CENTER</span><span>Resource detail · Preview</span></footer>
  </main>;
}
