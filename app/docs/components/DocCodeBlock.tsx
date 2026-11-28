"use client";

import { Children, isValidElement, type ReactNode } from "react";

function toText(node: ReactNode): string {
  return Children.toArray(node).map((child) => {
    if (typeof child === "string" || typeof child === "number") return String(child);
    if (isValidElement<{ children?: ReactNode }>(child)) return toText(child.props.children);
    return "";
  }).join("");
}

export default function DocCodeBlock({ children }: { children: ReactNode }) {
  const value = toText(children);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard access may be unavailable in insecure or embedded contexts.
    }
  }
  return (
    <div className="doc-code-frame">
      <div className="doc-code-toolbar"><span>CODE EXAMPLE</span><button type="button" onClick={copy} aria-label="Copy code">COPY ↗</button></div>
      <pre><code>{children}</code></pre>
    </div>
  );
}
