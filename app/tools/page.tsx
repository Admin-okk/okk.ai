import Link from "next/link";
import Toolbox from "./toolbox";

export const metadata = {
  title: "Developer Tools · OPECLAX.AI",
  description: "Browser-based utilities for JSON, JWT inspection, HTTP status codes and the OPECLAX.AI API sandbox."
};

export default function ToolsPage() {
  return <main className="shell">
    <section className="page-head docs-page-head">
      <div className="eyebrow">DEVELOPER WORKSPACE / UTILITIES</div>
      <h1>Tools for <em>builders.</em></h1>
      <p>Small, focused utilities that run in your browser. Sensitive values stay in the current page session and are not saved by these tools.</p>
      <div className="docs-page-meta"><span>4 UTILITIES</span><span>CLIENT-SIDE BY DEFAULT</span><span>NO PAID SERVICES</span></div>
    </section>
    <Toolbox />
    <section className="section docs-tools-note">
      <div className="eyebrow">SECURITY NOTE</div>
      <h2>Keep credentials under your control.</h2>
      <p>JWT inspection decodes claims but does not verify signatures. The API sandbox sends the key you enter directly to the current OPECLAX.AI origin and does not save it in browser storage. Never paste Production credentials into an untrusted device or shared session.</p>
      <div className="actions"><Link className="button" href="/docs/api-key-security">API key security guide ↗</Link><Link className="button" href="/docs">Browse Docs ↗</Link></div>
    </section>
    <footer><span>OPECLAX.AI · DEVELOPER TOOLS</span><span>LOCAL UTILITIES / V1</span></footer>
  </main>;
}
