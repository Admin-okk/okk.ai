import Link from "next/link";

// Keep the App Router not-found route statically renderable so Next.js does not
// fall back to prerendering the Pages Router /_error document for /404.
export const dynamic = "force-static";
export const revalidate = false;

export default function NotFound() {
  return (
    <main className="shell">
      <section className="page-head" role="status">
        <div className="eyebrow">OPECLAX.AI / 404</div>
        <h1>Page not <em>found.</em></h1>
        <p>The route may have moved, or the address may be incorrect.</p>
        <div className="actions">
          <Link className="button primary" href="/">Return home ↗</Link>
          <Link className="button" href="/docs">Browse documentation →</Link>
        </div>
      </section>
    </main>
  );
}
