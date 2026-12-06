"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";

type DockItemData = {
  label: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
};

function Icon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    docs: <><path d="M5 3h10l4 4v14H5z" /><path d="M15 3v5h4M8 12h8M8 16h8" /></>,
    code: <><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></>,
    tools: <><path d="M14 6a5 5 0 0 0-6.8 6.8L3 17l4 4 4.2-4.2A5 5 0 0 0 18 10l-3 3-4-4z" /></>,
    dock: <><rect x="3" y="4" width="18" height="16" rx="1" /><path d="M7 16h10M8 9h.01M12 9h.01M16 9h.01" /></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" /><rect x="13" y="3" width="8" height="5" /><rect x="13" y="10" width="8" height="11" /><rect x="3" y="13" width="8" height="8" /></>,
    terminal: <><path d="m4 6 6 6-6 6M12 18h8" /></>,
    github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5 1 15 3.5a13.2 13.2 0 0 0-7 0C5.5 1 3.3 1.6 3.3 1.6a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 1.8 8.8c0 5.2 3.1 6.4 6.1 6.7A3.4 3.4 0 0 0 7 18.1V22" /></>
  };

  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const items: DockItemData[] = [
  { label: "Home", href: "/", icon: <Icon name="home" /> },
  { label: "Docs", href: "/docs", icon: <Icon name="docs" /> },
  { label: "Playground", href: "/playground", icon: <Icon name="code" /> },
  { label: "Tools", href: "/tools", icon: <Icon name="tools" /> },
  { label: "Floating Dock", href: "/floating-dock", icon: <Icon name="dock" /> },
  { label: "Motion Lab", href: "/motion-lab", icon: <Icon name="dock" /> },
  { label: "Dashboard", href: "/dashboard", icon: <Icon name="dashboard" /> },
  { label: "Terminal", href: "/terminal", icon: <Icon name="terminal" /> },
  { label: "GitHub", href: "https://github.com/zskbot/OPECLAX.AI", icon: <Icon name="github" />, external: true }
];

function DockItem({ item, mouseX, active }: { item: DockItemData; mouseX: MotionValue<number>; active: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const targetSize = useTransform(mouseX, (latest) => {
    if (reduceMotion) return 44;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds || latest < 0) return 44;
    const distance = latest - (bounds.left + bounds.width / 2);
    return 44 + 20 * Math.exp(-(distance * distance) / 1500);
  });
  const size = useSpring(targetSize, { stiffness: 360, damping: 28, mass: 0.22 });

  const content = <>
    <motion.span className={`okk-dock-icon${active ? " is-active" : ""}`} style={{ width: size, height: size }}>
      {item.icon}
    </motion.span>
    <AnimatePresence>
      {hovered && <motion.span className="okk-dock-tooltip" initial={{ opacity: 0, y: 8, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5, scale: 0.96 }} transition={{ duration: reduceMotion ? 0 : 0.14 }}>
        {item.label}
      </motion.span>}
    </AnimatePresence>
  </>;

  const common = {
    ref,
    className: "okk-dock-link",
    "aria-label": item.label,
    "aria-current": active ? "page" as const : undefined,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false)
  };

  return item.external
    ? <a {...common} href={item.href} target="_blank" rel="noreferrer">{content}</a>
    : <Link {...common} href={item.href}>{content}</Link>;
}

export default function FloatingDock() {
  const pathname = usePathname();
  const mouseX = useMotionValue(-1000);
  const reduceMotion = useReducedMotion();

  return <motion.div className="okk-dock-position" initial={reduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={reduceMotion ? { duration: 0 } : { delay: 0.25, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
    <nav
      className="okk-floating-dock"
      aria-label="Quick navigation"
      onMouseMove={(event) => mouseX.set(event.clientX)}
      onMouseLeave={() => mouseX.set(-1000)}
    >
      {items.map((item) => {
        const active = !item.external && (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/")));
        return <DockItem key={item.href} item={item} mouseX={mouseX} active={active} />;
      })}
    </nav>
  </motion.div>;
}
