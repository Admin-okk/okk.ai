import Link from "next/link";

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
