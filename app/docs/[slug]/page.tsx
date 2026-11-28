import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import DocCodeBlock from "../components/DocCodeBlock";

export const dynamic = "force-dynamic";

export default async function DocDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = await getDb().docPage.findFirst({ where: { slug, status: "PUBLISHED" }, include: { category: true } });
  if (!doc) notFound();
  const guideIdentity = `${doc.slug} ${doc.title}`;
  const isGettingStarted = /getting[- ]started|quickstart|quick-start/i.test(guideIdentity);
  const isSecurity = /security|secure|authentication/i.test(guideIdentity);
  const isPreview = /preview.*(verification|verify)|verification.*preview|preview.*deploy/i.test(guideIdentity);

  return <main className="shell docs-shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / DOCS</span></Link><nav><Link href="/docs">All docs</Link><Link href="/docs/architecture">Architecture</Link><Link href="/community">Community</Link><Link href="/dashboard">Dashboard</Link></nav></header>
    {isGettingStarted && <section className="getting-started-hero">
      <div className="eyebrow"><span className="status-dot available"/> FIRST SUCCESS / LOCAL DEVELOPMENT</div>
      <h1>From zero to <em>your first API response.</em></h1>
      <p>Follow the setup guide below. In a configured local environment, you will start the app and inspect its health endpoint.</p>
      <div className="quickstart-grid">
        <div><small>01 / START THE APP</small><code>npm run dev</code><span>Run in your project terminal.</span></div>
        <div><small>02 / CHECK HEALTH</small><code>curl -i http://localhost:3000/api/health</code><span>Inspect the HTTP status and JSON checks.</span></div>
      </div>
      <div className="demo-honesty"><span className="status-dot degraded"/> <strong>Real capture pending</strong><span>Video will be added after a genuine local run is recorded. This page does not present a simulated terminal as a real demo.</span></div>
    </section>}
    {(isSecurity || isPreview) && <section className="docs-outcome-panel">
      <div className="eyebrow">{isSecurity ? "SECURITY / PRACTICAL WORKFLOW" : "DELIVERY / PREVIEW WORKFLOW"}</div>
      <h2>{isSecurity ? "Protect the boundary. Verify every credential path." : "Prove the Preview before calling it ready."}</h2>
      <p>{isSecurity ? "Work from the outside in: keep secrets server-side, authenticate each sensitive operation, and verify that failures do not disclose private data." : "Treat a successful build as the beginning of verification, not the finish line. Check the deployed route, health response and the environment bindings before accepting the Preview."}</p>
      <div className="docs-outcome-steps">
        {(isSecurity ? [
          ["01 / CONFIGURE", "Store secrets in the encrypted environment; never in source or client bundles."],
          ["02 / EXERCISE", "Test unauthenticated, invalid and authorized requests separately."],
          ["03 / CONFIRM", "Verify status codes, audit events and that responses contain no credentials."]
        ] : [
          ["01 / BUILD", "Confirm the framework build and type validation complete for the exact commit."],
          ["02 / DEPLOY", "Verify the Preview Worker and its isolated D1 binding are the intended targets."],
          ["03 / SMOKE TEST", "Request /api/health and exercise the critical page and API paths."]
        ]).map(([label, detail]) => <div key={label}><small>{label}</small><p>{detail}</p></div>)}
      </div>
    </section>}
    <article className="article docs-article">
      <div className="eyebrow">{doc.category.name} / {doc.version}</div>
      <h1>{doc.title}</h1>
      <p className="lead">{doc.summary}</p>
      <div className="docs-reading-meta"><span>OKK DOCUMENTATION</span><span>VERIFIED CONTENT / {doc.version.toUpperCase()}</span><Link href="/docs/architecture">VIEW ARCHITECTURE ↗</Link></div>
      <div className="markdown"><ReactMarkdown components={{
        pre: ({ children }) => <DocCodeBlock>{children}</DocCodeBlock>,
        blockquote: ({ children }) => <blockquote className="docs-callout">{children}</blockquote>,
        h2: ({ children }) => <h2 className="docs-heading">{children}</h2>,
        h3: ({ children }) => <h3 className="docs-subheading">{children}</h3>
      }}>{doc.content}</ReactMarkdown></div>
      <section className="lifecycle-panel"><div><div className="eyebrow">SERVICE LIFECYCLE</div><h2>Read status at a glance.</h2></div><div className="lifecycle-states"><span><i className="status-dot available"/>Available</span><span><i className="status-dot degraded"/>Degraded</span><span><i className="status-dot disconnected"/>Disconnected</span></div></section>
      <nav className="docs-pagination" aria-label="Documentation navigation"><Link href="/docs">← All documentation</Link><Link href="/docs/architecture">Architecture guide →</Link></nav>
    </article>
    <footer><span>OKK · DOCUMENTATION</span><span>Clear guides · real system boundaries</span></footer>
  </main>;
}
