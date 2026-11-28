"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const explore = [
  { label: "Home", href: "/", icon: "⌂" },
  { label: "Documentation", href: "/docs", icon: "▤" },
  { label: "API Reference", href: "/docs/openapi-contract", icon: "</>" },
  { label: "Developer Tools", href: "/tools", icon: "⌘" },
  { label: "AI Control Center", href: "/ai", icon: "◎" }
];
const community = [
  { label: "Community", href: "/community" },
  { label: "Support", href: "/support" },
  { label: "GitHub", href: "https://github.com/zskbot/okk.ai", external: true }
];

export default function HomeNavigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="shell home-shell">
    <header className="topbar home-topbar">
      <Link className="wordmark brand-wordmark" href="/" aria-label="OKK home"><img src="/brand/okk-mark.svg" alt="" /> <span>OKK</span><small>/ OPEN INFRA</small></Link>
      <nav className="home-desktop-nav" aria-label="Main navigation">
        <Link href="/docs">Docs</Link>
        <Link href="/platform">Platform</Link>
        <Link href="/brand">Brand</Link>
        <Link href="/community">Community</Link>
        <Link href="/ai">AI</Link>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/support">Support</Link>
        <a href="https://github.com/zskbot/okk" target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
      <Link className="topbar-cta home-desktop-cta" href="/dashboard">Open console <span>↗</span></Link>
      <button className="home-menu-trigger" type="button" aria-label="Open navigation menu" aria-expanded={open} aria-controls="okk-mobile-menu" onClick={() => setOpen(true)}>
        <span></span><span></span><span></span>
      </button>

      {open && <div className="home-menu-layer">
        <button className="home-menu-backdrop" type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)} />
        <section className="home-menu-sheet" id="okk-mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="home-menu-head">
            <Link className="wordmark" href="/" onClick={() => setOpen(false)}>OKK</Link>
            <button className="home-menu-close" type="button" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
          </div>
          <div className="home-menu-content">
            <div className="home-menu-group">
              <h2>KHÁM PHÁ</h2>
              {explore.map(item => <Link key={item.href} className={`home-menu-link${active(item.href) ? " is-active" : ""}`} href={item.href} aria-current={active(item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                <span className="home-menu-icon">{item.icon}</span><span>{item.label}</span>
              </Link>)}
            </div>
            <div className="home-menu-group home-menu-secondary">
              <h2>CỘNG ĐỒNG &amp; HỖ TRỢ</h2>
              {community.map(item => item.external
                ? <a key={item.href} className="home-menu-link" href={item.href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><span>{item.label}</span><span className="home-menu-out">↗</span></a>
                : <Link key={item.href} className={`home-menu-link${active(item.href) ? " is-active" : ""}`} href={item.href} onClick={() => setOpen(false)}><span>{item.label}</span></Link>)}
            </div>
          </div>
          <div className="home-menu-footer">
            <Link className={`home-menu-dashboard${active("/dashboard") ? " is-active" : ""}`} href="/dashboard" onClick={() => setOpen(false)}>Dashboard <span>→</span></Link>
            <Link className="home-menu-console" href="/dashboard" onClick={() => setOpen(false)}>Open console <span>↗</span></Link>
          </div>
        </section>
      </div>}
    </header>
    </div>
  );
}
