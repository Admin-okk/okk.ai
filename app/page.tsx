import Link from "next/link";
import Toolbox from "./tools/toolbox";

const capabilities = [
  { number: "01", label: "READ", title: "Documentation that stays close to the contract", body: "Publish versioned Markdown and OpenAPI references so developers can understand the surface before they call it.", href: "/docs", link: "Open documentation" },
  { number: "02", label: "IDENTITY", title: "Developer access with a clear boundary", body: "Registration, login and signed HTTP-only sessions keep account access explicit instead of hidden in the workflow.", href: "/dashboard", link: "Open dashboard" },
  { number: "03", label: "KEYS", title: "Create the key. See it once. Control it after.", body: "API keys can be created, listed and revoked. Raw key material is shown only once, while scopes, expiry and revocation stay inspectable.", href: "/dashboard", link: "Manage keys" },
  { number: "04", label: "SIGNALS", title: "Usage, rate limits and audit events", body: "Make platform behavior legible with usage metrics, per-minute rate limiting and audit trails for administrative actions.", href: "/dashboard", link: "View usage" }
];

const flow = [
  ["01", "Read", "Docs catalogue · OpenAPI 3.1"],
  ["02", "Identify", "Session · role · access"],
  ["03", "Issue", "Scoped key · expiry · revoke"],
  ["04", "Observe", "Usage · limits · audit"]
];

const boundaries = [
  ["AUTH", "Signed HTTP-only sessions", "Account access is explicit and same-origin mutations are checked."],
  ["KEY", "HMAC-SHA256 fingerprints", "Stored fingerprints use a separate pepper; raw keys do not persist."],
  ["RUNTIME", "Safe browser simulator", "The terminal page accepts predefined examples and does not run a server shell."],
  ["RELEASE", "Preview-first policy", "The repository keeps production claims behind CI, runtime, migration and security review."]
];

const principles = [
  ["01", "Open by design", "Build in the open, document decisions and make the platform easier to inspect."],
  ["02", "Useful documentation", "Turn complex APIs and workflows into clear, searchable developer knowledge."],
  ["03", "Community-powered", "Welcome contributors, educators and builders across languages and experience levels."]
];

export default function Home() {
  return (
    <main className="shell home-shell landing-page">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <div className="eyebrow"><span className="status-pulse" /> OKK / OPEN DEVELOPER INFRASTRUCTURE</div>
          <h1>Read the contract.<br /><em>Ship with signals.</em></h1>
          <p className="landing-lead">An open developer portal and API platform for documentation, developer identity, API keys, usage metering and practical workflows that keep the details visible.</p>
          <div className="actions landing-actions"><Link className="button primary" href="/docs">Explore the docs <span>↗</span></Link><Link className="button" href="/dashboard">Open console <span>→</span></Link></div>
          <div className="landing-proof"><span>OPEN SOURCE</span><i /><span>OPENAPI 3.1</span><i /><span>PREVIEW-FIRST</span></div>
        </div>
        <aside className="landing-console" aria-label="OKK platform workflow"><div className="console-bar"><span>OKK / PLATFORM SURFACE</span><span className="console-status"><b /> PREVIEW ONLINE</span></div><div className="console-heading"><small>THE WORKFLOW</small><strong>From docs<br />to a signal.</strong><p>A visible path through the developer stack.</p></div><div className="console-flow">{flow.map(([number, title, detail]) => <div key={number}><b>{number}</b><span><strong>{title}</strong><small>{detail}</small></span><i>↗</i></div>)}</div><div className="console-footer"><span>NO BLACK BOXES</span><span>OKK_0.4</span></div></aside>
      </section>

      <section className="landing-signal-row" aria-label="Repository facts"><div><strong>01</strong><span>DOCUMENT</span><small>Markdown + OpenAPI catalogue</small></div><div><strong>02</strong><span>IDENTIFY</span><small>Sessions + roles + access</small></div><div><strong>03</strong><span>CONTROL</span><small>Scopes + expiry + revoke</small></div><div><strong>04</strong><span>OBSERVE</span><small>Usage + rate limits + audit</small></div></section>

      <section className="landing-section landing-capabilities" id="platform"><div className="landing-section-head"><div><div className="eyebrow">THE PLATFORM</div><h2>Infrastructure that<br /><em>explains itself.</em></h2></div><p>OKK keeps the developer surface practical: read the contract, establish identity, issue a scoped key, then observe what happened.</p></div><div className="capability-grid">{capabilities.map(item => <article className="capability-card" key={item.number}><div className="capability-top"><span>{item.number} / {item.label}</span><span className="capability-mark">↗</span></div><h3>{item.title}</h3><p>{item.body}</p><Link href={item.href}>{item.link} <span>→</span></Link></article>)}</div></section>

      <section className="landing-section landing-architecture" id="workflow"><div className="landing-section-head"><div><div className="eyebrow">ONE CLEAR PATH</div><h2>Build the<br /><em>developer loop.</em></h2></div><p>The same language moves from the public catalogue to authenticated API calls. Each step gives the next one enough context.</p></div><div className="architecture-track">{flow.map(([number, title, detail], index) => <div className="architecture-step" key={number}><div className="architecture-node"><span>{number}</span><div>{title}</div></div><small>{detail}</small>{index < flow.length - 1 && <i className="architecture-line" />}</div>)}</div><div className="api-panel"><div className="api-panel-bar"><span><b /> API REQUEST / ECHO</span><span>POST /api/v1/echo</span></div><div className="api-panel-body"><pre>{`curl https://preview.okk.dev/api/v1/echo \\\n  -H "Authorization: Bearer okk_live_…" \\\n  -H "Content-Type: application/json" \\\n  -d '{"message":"hello"}'`}</pre><div className="api-result"><span>200 / OK</span><strong>{`{ "ok": true, "echo": "hello" }`}</strong><small>Scope checked · usage recorded · audit path available</small></div></div></div></section>

      <section className="landing-section landing-boundaries" id="security"><div className="landing-section-head"><div><div className="eyebrow">VISIBLE BOUNDARIES</div><h2>Security is part<br />of the product.</h2></div><p>Not a promise hidden in a footer. The repository documents the boundary so contributors can review it before extending the system.</p></div><div className="boundary-grid">{boundaries.map(([label, title, body]) => <article key={label}><div className="boundary-label">{label}</div><h3>{title}</h3><p>{body}</p></article>)}</div></section>

    <section className="home-section home-developer-tools" id="developer-tools">
      <div className="section-heading-row">
        <div><div className="eyebrow">DEVELOPER WORKSPACE / UTILITIES</div><h2>Developer tools,<br />built into OKK.</h2></div>
        <p>Format JSON, inspect JWT claims, look up HTTP status codes and test the OKK Echo API without leaving the homepage.</p>
      </div>
      <div className="home-tools-meta"><span>04 UTILITIES</span><span>CLIENT-SIDE BY DEFAULT</span><span>NO PAID SERVICES</span></div>
      <Toolbox />
      <div className="home-tools-security"><span>SECURITY BOUNDARY</span><p>JWT decoding does not verify signatures. API keys are kept in component state and sent only to this OKK origin when you submit a request. Never paste Production credentials into a shared device.</p><Link href="/docs/api-key-security">Read API key security ↗</Link></div>
    </section>

    <section className="home-section home-principles">
      <div className="section-heading-row">
        <div><div className="eyebrow">OUR APPROACH</div><h2>Better tools.<br />A more open web.</h2></div>
        <p>Inspired by the collaborative spirit of projects like MDN Web Docs, OKK aims to make technical knowledge accessible and developer workflows easier to understand.</p>
      </div>
      <div className="principle-grid">{principles.map(([number,title,description])=><article className="principle" key={number}><small>{number} / PRINCIPLE</small><h3>{title}</h3><p>{description}</p></article>)}</div>
      <div className="community-banner"><div><div className="eyebrow">OPEN COLLABORATION</div><h3>Good technology grows<br />when people build together.</h3><p>Share knowledge, improve documentation, contribute code and help welcome the next generation of builders.</p></div><Link className="button primary" href="/community">Explore the community ↗</Link></div>
    </section>
      <section className="landing-section landing-open" id="open"><div className="open-copy"><div className="eyebrow">OPEN BY DESIGN</div><h2>Make the next<br /><em>decision inspectable.</em></h2><p>OKK is built in the open. Read the source, review the OpenAPI contract, explore the restricted terminal simulator and help improve the developer path.</p><div className="actions"><a className="button primary" href="https://github.com/zskbot/okk.ai" target="_blank" rel="noreferrer">Read the source ↗</a><Link className="button" href="/community">Join the community →</Link></div></div><div className="open-card"><div className="open-card-top"><span>REPO / OKK.AI</span><span>CC0-1.0</span></div><pre>{`/app            product surface\n/openapi        contract\n/lib/security   boundary\n/tests          review trail\n/docs           decisions`}</pre><div className="open-card-bottom">BUILD / TEST / SHIP</div></div></section>

      <section className="landing-cta"><div><div className="eyebrow">START HERE</div><h2>Read the contract.<br /><em>Then make it better.</em></h2></div><div className="actions"><Link className="button primary" href="/docs">Read the docs ↗</Link><Link className="button" href="/brand">View the brand system</Link></div></section><footer className="home-footer landing-footer"><span>OKK · OPEN DEVELOPER INFRASTRUCTURE</span><div><Link href="/docs">Docs</Link><Link href="/brand">Brand</Link><Link href="/support">Support</Link><a href="https://github.com/zskbot/okk.ai" target="_blank" rel="noreferrer">GitHub ↗</a></div><span>PREVIEW-FIRST / BUILD IN THE OPEN</span></footer>
    </main>
  );
}
