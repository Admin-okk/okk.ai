import Link from "next/link";

const modules = [
  ["01", "Documentation Engine", "Versioned guides, API references and OpenAPI contracts.", "/docs"],
  ["02", "Developer Dashboard", "Manage API credentials and inspect account usage.", "/dashboard"],
  ["03", "API Playground", "Explore the authenticated sandbox API.", "/playground"],
  ["04", "Platform Status", "Service health and platform readiness.", "/api/health"],
  ["05", "Interactive Terminal", "Restricted browser command simulator.", "/terminal"],
  ["06", "Support Center", "Search product documentation, platform resources and support workflows.", "/support"]
];

export default function Home() {
  return <main className="shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / PLATFORM</span></Link><nav><Link href="/docs">Documentation</Link><Link href="/dashboard">Dashboard</Link><Link href="/terminal">Terminal</Link><Link href="/support">Support</Link><a href="https://github.com/zskbot/okk">GitHub ↗</a></nav></header>
    <section className="hero"><div className="eyebrow">OPEN DEVELOPER INFRASTRUCTURE / 0.3</div><h1>Build APIs.<br/><em>Ship with clarity.</em></h1><p>A developer platform with versioned documentation, API credentials, usage controls and a contract-first workflow.</p><div className="actions"><Link className="button primary" href="/docs">Explore documentation ↗</Link><Link className="button" href="/dashboard">Open dashboard</Link></div><div className="meta"><span>OPEN SOURCE</span><span>API FIRST</span><span>SECURE BY DEFAULT</span></div></section>
    <section className="section"><div className="section-title"><div><div className="eyebrow">PLATFORM MODULES</div><h2>Everything in one workflow.</h2></div><p>Core modules connect documentation, identity, API credentials, usage controls and Cloudflare D1 persistence.</p></div><div className="module-grid">{modules.map(([n,title,desc,href])=><Link className="module" href={href} key={n}><small>{n} / MODULE</small><h3>{title}</h3><p>{desc}</p><span>OPEN MODULE ↗</span></Link>)}</div></section>
    <section className="section split"><div><div className="eyebrow">ARCHITECTURE</div><h2>Contracts first.<br/>Infrastructure second.</h2></div><div><p>OKK separates the documentation experience from identity, API key verification, rate limiting and data persistence. The static GitHub Pages entry remains a public review surface; the full application runs on Cloudflare Workers via OpenNext and Cloudflare D1.</p><pre>{`Developer Portal → Identity / API Gateway
                 → Docs Engine / OpenAPI
                 → Cloudflare D1 / Audit / Usage`}</pre></div></section>
    <footer><span>OKK · CC0-1.0</span><span>Cloudflare Preview target · No Production route</span></footer>
  </main>;
}
