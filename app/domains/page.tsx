"use client";

import "./domain-manager.css";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Zone = {
  id: string; name: string; status: string; paused: boolean;
  name_servers?: string[]; original_name_servers?: string[] | null;
  activated_on?: string | null; modified_on?: string; plan?: { name?: string };
  ssl?: { value?: string } | null;
  routes?: { id: string; pattern: string; script?: string | null }[];
  dnsRecordCount?: number | null;
};
type Worker = { id: string; modified_on?: string; created_on?: string; usage_model?: string };
type Inventory = {
  status: "connected" | "not_configured" | "error";
  message?: string; source?: string; accountId?: string;
  zones: Zone[]; workers: Worker[]; checkedAt: string;
};

const statusTone = (value: string) => {
  const v = value.toLowerCase();
  if (v === "active" || v === "connected") return "is-good";
  if (v === "pending" || v === "initializing") return "is-warn";
  return "is-muted";
};
const dateLabel = (value?: string | null) => value ? new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" }) : "—";

export default function DomainRegistryPage() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/domain-registry", { cache: "no-store" });
      const data = await response.json() as Inventory;
      setInventory(data);
      if (!response.ok) setError(data.message || "Cloudflare inventory could not be loaded.");
    } catch {
      setError("Unable to reach the Domain Registry API.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const zones = useMemo(() => inventory?.zones ?? [], [inventory?.zones]);
  const filtered = useMemo(() => zones.filter(zone => {
    const matchesQuery = zone.name.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all" || zone.status.toLowerCase() === filter;
    return matchesQuery && matchesFilter;
  }), [zones, query, filter]);
  const active = zones.filter(zone => zone.status === "active").length;
  const pending = zones.filter(zone => zone.status === "pending").length;
  const workerCount = inventory?.workers.length ?? 0;

  return <main className="shell domain-page">
    <div className="domain-breadcrumb"><Link href="/dashboard">Workspace</Link><span>/</span><span>Domain Manager</span></div>
    <section className="domain-hero">
      <div>
        <div className="eyebrow">INFRASTRUCTURE / DOMAIN CONTROL</div>
        <h1>Domain Registry<span>.</span></h1>
        <p>One place to inspect domains, DNS delegation, TLS posture and Worker routing across your Cloudflare account.</p>
      </div>
      <div className="domain-hero-actions">
        <span className={`domain-connection ${inventory?.status === "connected" ? "is-good" : "is-muted"}`}><i />{inventory?.status === "connected" ? "CLOUDFLARE CONNECTED" : inventory?.status === "not_configured" ? "READ-ONLY LINK NOT CONFIGURED" : loading ? "CHECKING CONNECTION" : "CONNECTION UNAVAILABLE"}</span>
        <button className="button" onClick={() => void refresh()} disabled={loading}>{loading ? "Checking…" : "↻ Refresh inventory"}</button>
      </div>
    </section>

    <section className="domain-stat-grid" aria-label="Domain inventory summary">
      <article><small>REGISTERED ZONES</small><strong>{loading ? "—" : zones.length}</strong><span>Cloudflare zone inventory</span></article>
      <article><small>ACTIVE</small><strong>{loading ? "—" : active}</strong><span>Delegation activated in Cloudflare</span></article>
      <article><small>PENDING</small><strong>{loading ? "—" : pending}</strong><span>Awaiting registrar delegation</span></article>
      <article><small>WORKERS</small><strong>{loading ? "—" : workerCount}</strong><span>Scripts in connected account</span></article>
    </section>

    <section className="domain-section">
      <div className="domain-section-head"><div><div className="eyebrow">01 / REGISTRY</div><h2>Your domains</h2><p>Inventory is fetched directly from Cloudflare. Registrar ownership and public delegation are not inferred from zone metadata.</p></div><span className="domain-count">{filtered.length.toString().padStart(2,"0")} RECORDS</span></div>
      <div className="domain-toolbar">
        <label className="domain-search"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search domains…" aria-label="Search domains"/></label>
        <div className="domain-filters" aria-label="Filter zones">
          {["all","active","pending"].map(value => <button key={value} className={filter === value ? "is-selected" : ""} onClick={() => setFilter(value)}>{value.toUpperCase()}</button>)}
        </div>
      </div>
      {loading ? <div className="domain-empty"><span className="domain-loader" />Reading Cloudflare inventory…</div> :
        inventory?.status === "not_configured" ? <div className="domain-empty domain-setup"><div className="eyebrow">CONNECTION REQUIRED</div><h3>Connect Cloudflare in read-only mode.</h3><p>{inventory.message}</p><div className="domain-secret-list"><code>CLOUDFLARE_API_TOKEN</code><code>CLOUDFLARE_ACCOUNT_ID</code></div><small>Use a token scoped to Zone:Read, DNS:Read, Zone Settings:Read, Workers Scripts:Read and Workers Routes:Read. Store CLOUDFLARE_API_TOKEN as an encrypted Worker Secret and CLOUDFLARE_ACCOUNT_ID as a Worker variable — never put the token in source code or chat. Administrator sign-in is required to read account inventory.</small></div> :
        error ? <div className="domain-empty"><strong>Inventory unavailable</strong><p>{error}</p></div> :
        filtered.length === 0 ? <div className="domain-empty">No domains match this view.</div> :
        <div className="domain-table-wrap"><table className="domain-table"><thead><tr><th>DOMAIN</th><th>ZONE STATUS</th><th>NAMESERVERS</th><th>DNS RECORDS</th><th>SSL MODE</th><th>WORKER ROUTES</th><th>LAST UPDATED</th></tr></thead><tbody>
          {filtered.map(zone => <tr key={zone.id}><td><strong>{zone.name}</strong><small>{zone.plan?.name || "Cloudflare zone"}</small></td><td><span className={`domain-status ${statusTone(zone.status)}`}>{zone.status}</span></td><td><span className="domain-mono">{zone.name_servers?.length ? zone.name_servers.join(" · ") : "Not returned"}</span><small>{zone.original_name_servers?.length ? "Original NS recorded" : "Registrar delegation unverified"}</small></td><td>{zone.dnsRecordCount === null || zone.dnsRecordCount === undefined ? "—" : zone.dnsRecordCount}</td><td><span className="domain-mono">{zone.ssl?.value?.toUpperCase() || "NOT AVAILABLE"}</span></td><td>{zone.routes?.length ?? 0} routes</td><td>{dateLabel(zone.modified_on)}</td></tr>)}
        </tbody></table></div>}
      <div className="domain-table-foot"><span>READ-ONLY · NO DNS MUTATIONS</span><span>LAST CHECK: {inventory?.checkedAt ? new Date(inventory.checkedAt).toLocaleString() : "—"}</span></div>
    </section>

    <section className="domain-lower-grid">
      <article className="domain-panel"><div className="eyebrow">02 / WORKER INVENTORY</div><h2>Compute scripts</h2><p>Worker scripts visible to the configured Cloudflare account.</p>{inventory?.workers.length ? inventory.workers.map(worker => <div className="domain-worker-row" key={worker.id}><div><strong>{worker.id}</strong><small>{worker.usage_model || "Standard"} runtime · updated {dateLabel(worker.modified_on)}</small></div><span className="domain-status is-good">DISCOVERED</span></div>) : <div className="domain-subtle">{loading ? "Loading scripts…" : "No Worker scripts returned."}</div>}</article>
      <article className="domain-panel"><div className="eyebrow">03 / CONTROL BOUNDARIES</div><h2>Safe by default</h2><ul className="domain-boundaries"><li><span>✓</span> GET-only Cloudflare requests</li><li><span>✓</span> No DNS record writes</li><li><span>✓</span> No nameserver changes</li><li><span>✓</span> No Worker deployment or routing writes</li><li><span>✓</span> No database migration</li></ul><p className="domain-note">Registrar-level delegation is a separate verification step. Cloudflare&apos;s assigned nameservers do not prove that the registrar is already pointing to them.</p></article>
    </section>
    <footer className="domain-footer"><span>OPECLAX DOMAIN MANAGER / REGISTRY 0.1</span><Link href="/">BACK TO PLATFORM ↗</Link></footer>
  </main>;
}
