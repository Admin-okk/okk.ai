import Link from "next/link";

const previews = [
  {
    name: "AutoBot · Documentation",
    type: "Cloudflare Pages Preview",
    owner: "WebSandBox/autobot · feat/approval-gate-d1-0007",
    description: "Isolated AutoBot documentation and approval-gate review surface. Its Worker and D1 remain separate from OPECLAX.",
    url: "https://feat-approval-gate-d1-0007.autobot-staging-preview.pages.dev/docs/#overview"
  },
  {
    name: "AutoBot · HTTP smoke",
    type: "Cloudflare Pages Preview",
    owner: "WebSandBox/autobot · feat/autobot-preview-http-smoke-0001",
    description: "Separate AutoBot Preview surface for the HTTP smoke-test experience; not a shared OPECLAX runtime.",
    url: "https://feat-autobot-preview-http-sm.autobot-8wh.pages.dev/autobot/"
  },
  {
    name: "OPECLAX · Static documentation",
    type: "GitHub Pages",
    owner: "zskbot/OPECLAX.AI · gh-pages",
    description: "Static documentation entry point. GitHub Pages does not execute the Next.js API, authentication or database routes.",
    url: "https://zskbot.github.io/OPECLAX.AI/#/start/getting-started"
  },
  {
    name: "OPECLAX · Showcase",
    type: "Cloudflare Pages Preview",
    owner: "zskbot/sandboxcode-docs · feat/huynh-thuong-personal-homepage",
    description: "Independent portfolio/showcase surface. Only the deployed homepage is linked; the source repository is not vendored into this application.",
    url: "https://460bab74.zskbot-portfolio-pr50-preview.pages.dev/"
  },
  {
    name: "OPECLAX · Documentation workspace",
    type: "Documentation.AI draft",
    owner: "OPECLAX.AI · opeclax-docs-draft",
    description: "Working documentation branch with its own publishing lifecycle. It remains the independent docs workspace until a one-way content mirror is validated.",
    url: "https://opeclax-docs-draft--opeclax-ai.documentationai.com"
  }
] as const;

export const metadata = {
  title: "Preview Hub · OPECLAX.AI",
  description: "A single launch surface for the five independently hosted OPECLAX ecosystem Preview sources."
};

export default function PreviewHubPage() {
  return <main className="shell">
    <section className="page-head">
      <div className="eyebrow">PLATFORM / PREVIEW HUB</div>
      <h1>One entry point.<br /><em>Independent runtimes.</em></h1>
      <p>Open the five approved Preview surfaces from one place. Each source keeps its own repository, deployment, credentials, data and release boundary.</p>
      <div className="docs-page-meta"><span>05 PREVIEW SOURCES</span><span>NO IFRAME PROXY</span><span>PREVIEW ONLY</span></div>
      <div className="actions">
        <Link className="button" href="/ecosystem">Ecosystem registry ↗</Link>
        <Link className="button" href="/docs">Developer docs ↗</Link>
      </div>
    </section>
    <section className="section">
      <div className="section-title"><div><div className="eyebrow">APPROVED SOURCES</div><h2>Launch Preview</h2></div><p>EXTERNAL TARGETS</p></div>
      <div className="module-grid">
        {previews.map((preview, index) => <article className="module" key={preview.url}>
          <div className="home-module-top"><span>0{index + 1} / {preview.type.toUpperCase()}</span><span>PREVIEW</span></div>
          <h3>{preview.name}</h3>
          <p>{preview.description}</p>
          <p className="preview-hub-owner">{preview.owner}</p>
          <a className="module-open" href={preview.url} target="_blank" rel="noreferrer">OPEN PREVIEW <b>↗</b></a>
        </article>)}
      </div>
    </section>
    <section className="section preview-hub-boundary">
      <div className="eyebrow">INTEGRATION BOUNDARY</div>
      <h2>Separate by default</h2>
      <p>This hub is navigation only. It does not proxy requests, embed external applications, share cookies, transfer secrets, connect databases or trigger deployments. Verify each destination independently before treating it as an accepted release.</p>
    </section>
  </main>;
}
