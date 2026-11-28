import Link from "next/link";

export const metadata = {
  title: "Floating Dock · OKK",
  description: "A Motion-powered quick navigation dock for the OKK developer workspace."
};

const capabilities = [
  { number: "01", title: "Proximity magnification", description: "Icons respond to pointer distance with spring-based Motion values, keeping the interaction fluid and precise." },
  { number: "02", title: "Context-aware navigation", description: "The current route is highlighted automatically. Internal links stay inside OKK and GitHub opens safely in a new tab." },
  { number: "03", title: "Keyboard and touch ready", description: "Every destination is a real link with a visible focus state, accessible label and a compact layout for smaller screens." }
];

export default function FloatingDockPage() {
  return <main className="shell okk-dock-page">
    <header className="topbar">
      <Link className="wordmark" href="/">OKK<span> / INTERACTIVE COMPONENTS</span></Link>
      <nav aria-label="Component navigation"><Link href="/docs">Docs</Link><Link href="/tools">Tools</Link><Link href="/dashboard">Dashboard</Link></nav>
    </header>

    <section className="page-head">
      <div className="eyebrow">NAVIGATION / MOTION INTERACTION</div>
      <h1>Move through<br /><em>your workspace.</em></h1>
      <p>A responsive floating dock for the OKK developer platform. Move your pointer across the dock to feel the spring magnification, or use the keyboard and touch controls to navigate.</p>
      <div className="docs-page-meta"><span>REACT</span><span>TAILWIND CSS V4</span><span>MOTION</span><span>ACCESSIBLE LINKS</span></div>
    </section>

    <section className="okk-dock-demo-panel">
      <div className="okk-dock-demo-top"><span>LIVE COMPONENT / GLOBAL NAVIGATION</span><span className="okk-dock-live"><i /> ACTIVE</span></div>
      <div className="okk-dock-demo-content">
        <div className="okk-dock-demo-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="okk-dock-demo-copy">
          <div className="eyebrow">TRY THE INTERACTION</div>
          <h2>Hover. Focus.<br /><em>Navigate.</em></h2>
          <p>The dock is active across OKK pages. Move to the bottom edge of the screen to explore quick links. On touch devices, swipe horizontally through the dock.</p>
          <Link className="button primary" href="/docs">Explore OKK docs ↗</Link>
        </div>
        <div className="okk-dock-demo-meta"><span>POINTER PROXIMITY</span><span>SPRING RESPONSE</span><span>ROUTE AWARE</span></div>
      </div>
    </section>

    <section className="section">
      <div className="section-title"><div><div className="eyebrow">INTERACTION MODEL</div><h2>Small movement.<br />Useful feedback.</h2></div><p>Designed to feel responsive without distracting from the content or changing the visual language of OKK.</p></div>
      <div className="grid grid-cols-1 gap-px border border-[var(--line)] bg-[var(--line)] md:grid-cols-3">
        {capabilities.map((item) => <article key={item.number} className="min-h-52 bg-[var(--bg)] p-6 transition-colors duration-200 hover:bg-[#111]">
          <span className="font-mono text-[10px] tracking-[.12em] text-[var(--accent)]">{item.number} / INTERACTION</span>
          <h3 className="mt-7 text-lg font-semibold tracking-tight text-[var(--text)]">{item.title}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{item.description}</p>
        </article>)}
      </div>
    </section>

    <section className="section okk-dock-implementation">
      <div className="eyebrow">IMPLEMENTATION</div>
      <h2>Built for the OKK stack.</h2>
      <p>The component uses React for navigation state, Tailwind utilities for responsive layout and Motion for spring-based icon scaling and tooltip transitions.</p>
      <pre><code>npm install motion tailwindcss @tailwindcss/postcss postcss</code></pre>
      <div className="actions"><Link className="button" href="https://ui.aceternity.com/components/floating-dock" target="_blank">Aceternity reference ↗</Link><Link className="button" href="https://motion.dev/docs/react" target="_blank">Motion documentation ↗</Link></div>
    </section>

    <footer><span>OKK · FLOATING DOCK</span><span>REACT / TAILWIND / MOTION</span></footer>
  </main>;
}
