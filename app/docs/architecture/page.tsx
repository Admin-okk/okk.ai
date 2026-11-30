import Link from "next/link";
import DocArchitectureDiagram from "../components/DocArchitectureDiagram";

export const metadata = { title: "Architecture · OPECLAX.AI Docs", description: "Understand the OPECLAX.AI request path, Worker boundary and D1 data layer." };

export default function ArchitecturePage() {
  return <main className="shell docs-shell">
    <header className="topbar"><Link className="wordmark" href="/">OPECLAX.AI<span> / DOCS</span></Link><nav><Link href="/docs">All docs</Link><Link href="/community">Community</Link><Link href="/dashboard">Dashboard</Link></nav></header>
    <section className="docs-hero"><div className="eyebrow">SYSTEM DESIGN / REQUEST LIFECYCLE</div><h1>Architecture, <em>at a glance.</em></h1><p>Follow a request from the browser to the Cloudflare Worker, through the data boundary, and back as a response.</p><div className="docs-hero-meta"><span>01 — EDGE RUNTIME</span><span>02 — DATA ACCESS</span><span>03 — RESPONSE</span></div></section>
    <section className="docs-section"><div className="docs-section-heading"><div><div className="eyebrow">REQUEST FLOW</div><h2>One clear path through the system.</h2></div><p>The Worker is the server-side boundary. It validates requests, applies application logic and accesses D1 through the configured binding.</p></div><DocArchitectureDiagram/></section>
    <section className="docs-section architecture-steps"><article><small>01 / CLIENT</small><h3>Browser request</h3><p>The browser requests a page or API endpoint over HTTPS. Client-side code never receives server-only credentials.</p></article><article><small>02 / EDGE</small><h3>Cloudflare Worker</h3><p>The application runtime handles routing, session checks, validation and server-side operations.</p></article><article><small>03 / DATA</small><h3>D1 database</h3><p>Data access happens behind the Worker boundary through the configured <code>DB</code> binding.</p></article><article><small>04 / RESPONSE</small><h3>Return to client</h3><p>The application returns HTML or JSON with the appropriate HTTP status and cache/security headers.</p></article></section>
    <section className="docs-next"><div><div className="eyebrow">CONTINUE LEARNING</div><h2>Build a reliable mental model.</h2><p>Start with the published setup guide, then review security and Preview verification.</p></div><Link className="button primary" href="/docs">Browse documentation ↗</Link></section>
    <footer><span>OPECLAX.AI · ARCHITECTURE</span><span>Conceptual request flow · not live telemetry</span></footer>
  </main>;
}
