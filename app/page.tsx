import Link from "next/link";

const modules = [
  ["01", "Documentation Engine", "Versioned guides, API references and OpenAPI contracts.", "/docs"],
  ["02", "Developer Dashboard", "Manage API credentials and inspect account usage.", "/dashboard"],
  ["03", "API Playground", "Explore the authenticated sandbox API.", "/playground"],
  ["04", "Platform Status", "Service health and platform readiness.", "/api/health"],
  ["05", "Interactive Terminal", "Explore the restricted browser command sandbox.", "/terminal"]
];

export default function Home() {
  return <main className="shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / PLATFORM</span></Link><nav><Link href="/docs">Documentation</Link><Link href="/dashboard">Dashboard</Link><Link href="/terminal">Terminal</Link><a href="https://github.com/zskbot/okk">GitHub ↗</a></nav></header>
    <section className="hero"><div className="eyebrow">OPEN DEVELOPER INFRASTRUCTURE / 0.2</div><h1>Build APIs.<br/><em>Ship with clarity.</em></h1><p>A developer platform with versioned documentation, API credentials, usage controls and a contract-first workflow.</p><div className="actions"><Link className="button primary" href="/docs">Explore documentation ↗</Link><Link className="button" href="/dashboard">Open dashboard</Link></div><div className="meta"><span>OPEN SOURCE</span><span>API FIRST</span><span>SECURE BY DEFAULT</span></div></section>
    <section className="section"><div className="section-title"><div><div className="eyebrow">PLATFORM MODULES</div><h2>Everything in one workflow.</h2></div><p>Core modules are connected to server routes and a PostgreSQL data model. Configure the environment before enabling hosted services.</p></div><div className="module-grid">{modules.map(([n,title,desc,href])=><Link className="module" href={href} key={n}><small>{n} / MODULE</small><h3>{title}</h3><p>{desc}</p><span>OPEN MODULE ↗</span></Link>)}</div></section>
    <section className="section split"><div><div className="eyebrow">ARCHITECTURE</div><h2>Contracts first.<br/>Infrastructure second.</h2></div><div><p>OKK separates the documentation experience from identity, API key verification, rate limiting and data persistence. The static GitHub Pages entry remains available for public review; the full application requires a Node.js runtime and PostgreSQL.</p><pre>{`Developer Portal → Identity / API Gateway
                 → Docs Engine / OpenAPI
                 → PostgreSQL / Audit / Usage`}</pre></div></section>
    <footer><span>OKK · CC0-1.0</span><span>Developer platform · Preview build</span></footer>
  </main>;
}
