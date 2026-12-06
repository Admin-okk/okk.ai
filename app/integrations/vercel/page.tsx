import Link from "next/link";
import styles from "./vercel.module.css";

export const metadata = {
  title: "Vercel Ecosystem · OKK",
  description: "Explore Vercel CLI, agent skills, framework builders, monorepo packages, internals and Next.js/NestJS examples inside OKK."
};

const badges = ["VERCEL CLI", "AGENT SKILLS", "MONOREPO", "NEXT.JS", "NESTJS", "PREVIEW FIRST", "APACHE-2.0"];

const sourceGroups = [
  {
    id: "01", title: "CLI & agent workflow", label: "DEVELOPER TOOLING",
    description: "Official Vercel CLI workflow and the agent skill used to inspect commands, deployments, environment variables, logs and project configuration.",
    items: [
      { name: "Vercel CLI Skill", detail: "Installed in OKK at skills/vercel-cli/SKILL.md; upstream workflow references remain linked to Vercel.", href: "https://github.com/vercel/vercel/blob/main/skills/vercel-cli/SKILL.md", tag: "INTEGRATED" },
      { name: "CLI package", detail: "The vercel npm CLI source package, command implementation, scripts and tests.", href: "https://github.com/zskbot/vercel/tree/main/packages/cli", tag: "SOURCE CATALOG" },
      { name: "CLI UX skill", detail: "Design contract for command names, prompts, stdout/stderr, JSON output, consent and exit codes.", href: "https://github.com/vercel/vercel/tree/main/packages/cli/.agents/skills/cli-ux", tag: "REFERENCE" }
    ]
  },
  {
    id: "02", title: "Internals & package map", label: "MONOREPO ARCHITECTURE",
    description: "A navigable map to the upstream internals and package families. OKK references these sources instead of vendoring the full monorepo or its private implementation details.",
    items: [
      { name: "internals/", detail: "Internal shared implementation and tooling. Inspect upstream ownership, dependency boundaries and package-specific guidance before reusing code.", href: "https://github.com/zskbot/vercel/tree/main/internals", tag: "UPSTREAM SOURCE" },
      { name: "packages/", detail: "Workspace packages and framework builders. The CLI and Next.js builder manifests are catalogued as separate packages.", href: "https://github.com/zskbot/vercel/tree/main/packages", tag: "UPSTREAM SOURCE" },
      { name: "@vercel/next", detail: "Next.js build adapter package; source, tests and package contract remain maintained upstream.", href: "https://github.com/zskbot/vercel/tree/main/packages/next", tag: "FRAMEWORK BUILDER" }
    ]
  },
  {
    id: "03", title: "Framework examples", label: "STARTER PROJECTS",
    description: "Framework starters are documented as separate templates. Import the original example when you need its complete source and dependency tree.",
    items: [
      { name: "Next.js example", detail: "Next.js 16 / React 19 starter with dev, build, start and lint scripts.", href: "https://github.com/zskbot/vercel/tree/main/examples/nextjs", tag: "NEXT.JS 16" },
      { name: "NestJS example", detail: "NestJS 11 / Node backend starter with build, dev, production and Jest test workflows.", href: "https://github.com/zskbot/vercel/tree/main/examples/nestjs", tag: "NESTJS 11" },
      { name: "All Vercel examples", detail: "Browse additional starter apps, solutions, integrations and deployment patterns.", href: "https://github.com/zskbot/vercel/tree/main/examples", tag: "EXAMPLE INDEX" }
    ]
  }
];

const workflow = [
  ["01", "Inspect", "Read the project manifest, installed CLI version, repository mapping and exact target before running a command."],
  ["02", "Preview", "Use a branch and Preview deployment for build validation. Keep production aliases and domains untouched."],
  ["03", "Verify", "Check the deployment URL, build output, health route and relevant runtime logs. A successful upload is not proof of readiness."],
  ["04", "Approve", "Ask before production deploys, DNS changes, resource provisioning, billing or destructive operations."]
];

export default function VercelEcosystemPage() {
  return <main className={`shell ${styles.page}`}>
    <header className="topbar">
      <Link className="wordmark" href="/">OKK<span> / VERCEL ECOSYSTEM</span></Link>
      <nav><Link href="/integrations/replitlm">ReplitLM</Link><Link href="/integrations/21st-labs">21st Labs</Link><Link href="/docs">Docs</Link><Link href="/">Home</Link></nav>
    </header>

    <section className={styles.hero}>
      <div className="eyebrow">OKK INTEGRATION / VERCEL PLATFORM</div>
      <div className={styles.badges}>{badges.map((badge) => <span key={badge}>{badge}</span>)}</div>
      <h1>Ship with<br /><em>confidence.</em></h1>
      <p className={styles.lead}>A unified Vercel workspace for CLI operations, agent skills, framework builders and starter projects. Explore the source, understand the architecture and move through a guarded Preview-first workflow.</p>
      <div className="actions">
        <a className="button primary" href="https://github.com/zskbot/vercel" target="_blank" rel="noreferrer">Open source repository ↗</a>
        <a className="button" href="https://vercel.com/docs/cli" target="_blank" rel="noreferrer">CLI documentation ↗</a>
        <Link className="button" href="/docs">OKK documentation ↗</Link>
      </div>
      <div className={styles.heroVisual} aria-label="Vercel workflow illustration">
        <div className={styles.visualTop}><span>OKK / VERCEL PIPELINE</span><span>PREVIEW MODE</span></div>
        <div className={styles.pipeline}>
          <div><b>01</b><strong>Source</strong><small>Git repository</small></div><i>→</i>
          <div><b>02</b><strong>Build</strong><small>CLI / Framework</small></div><i>→</i>
          <div><b>03</b><strong>Preview</strong><small>Isolated deploy</small></div><i>→</i>
          <div><b>04</b><strong>Verify</strong><small>Health / Logs</small></div>
        </div>
        <div className={styles.visualBottom}><span>● SAFE WORKFLOW</span><span>PRODUCTION REQUIRES APPROVAL</span></div>
      </div>
      <div className={styles.sourceNote}>Source map: zskbot/vercel · upstream Vercel monorepo · no full source vendoring</div>
    </section>

    <section className={styles.stats}>
      <div><strong>01</strong><span>AGENT SKILL</span><small>Installed in repository</small></div>
      <div><strong>03</strong><span>SOURCE GROUPS</span><small>CLI · internals · examples</small></div>
      <div><strong>02</strong><span>FRAMEWORK STARTERS</span><small>Next.js · NestJS</small></div>
      <div><strong>0</strong><span>PRODUCTION CHANGES</span><small>No deployment or DNS mutation</small></div>
    </section>

    {sourceGroups.map((group) => <section className={styles.section} key={group.id}>
      <div className={styles.sectionHead}><div><div className="eyebrow">{group.id} / {group.label}</div><h2>{group.title}</h2></div><p>{group.description}</p></div>
      <div className={styles.cards}>{group.items.map((item) => <article className={styles.card} key={item.name}>
        <div className={styles.cardTop}><span>{item.tag}</span><b>↗</b></div><h3>{item.name}</h3><p>{item.detail}</p><a href={item.href} target="_blank" rel="noreferrer">View upstream source ↗</a>
      </article>)}</div>
    </section>)}

    <section className={styles.section}>
      <div className={styles.sectionHead}><div><div className="eyebrow">04 / DELIVERY CONTRACT</div><h2>Preview before production.</h2></div><p>Vercel's own CLI guidance requires exact target resolution and treats non-interactive execution as separate from user consent. OKK applies stricter guardrails to connected workflows.</p></div>
      <div className={styles.workflow}>{workflow.map(([number,title,description]) => <article key={number}><b>{number}</b><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
      <div className={styles.notice}><strong>Credential boundary</strong><p>Never put VERCEL_TOKEN in source code, browser bundles, screenshots, issues or chat. Use a private CI/hosting secret store and expose only non-sensitive readiness status to the UI.</p></div>
    </section>

    <section className={styles.section}>
      <div className={styles.sectionHead}><div><div className="eyebrow">05 / STARTER ROUTES</div><h2>Choose a framework.</h2></div><p>These links open the original upstream example folders. OKK does not copy the NestJS sample source because its package manifest currently declares UNLICENSED; review its licensing before redistribution.</p></div>
      <div className={styles.frameworks}>
        <a href="https://github.com/zskbot/vercel/tree/main/examples/nextjs" target="_blank" rel="noreferrer"><span>NEXT.JS / REACT</span><strong>Build a web application</strong><small>Next.js 16 · React 19 · TypeScript</small><b>Open starter ↗</b></a>
        <a href="https://github.com/zskbot/vercel/tree/main/examples/nestjs" target="_blank" rel="noreferrer"><span>NESTJS / NODE</span><strong>Build an API service</strong><small>NestJS 11 · Express · Jest</small><b>Review license & open ↗</b></a>
      </div>
    </section>

    <section className={styles.footerCta}>
      <div className="eyebrow">READY TO EXPLORE</div><h2>Build the next release<br />on a safer workflow.</h2>
      <div className="actions"><a className="button primary" href="https://github.com/zskbot/vercel" target="_blank" rel="noreferrer">Explore Vercel source ↗</a><Link className="button" href="/integrations/replitlm">Open ReplitLM AI Lab</Link></div>
    </section>
    <footer><span>OKK · VERCEL ECOSYSTEM</span><span>Source links · skill installed · Preview-first</span></footer>
  </main>;
}
