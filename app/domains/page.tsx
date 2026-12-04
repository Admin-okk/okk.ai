"use client";

import "./domain-manager.css";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type DnsRecord = {
  id: string; type: string; name: string; content: string; ttl: number;
  proxied?: boolean; priority?: number; comment?: string | null;
};
type Zone = {
  id: string; name: string; status: string; paused: boolean; registrar?: string | null;
  name_servers?: string[]; original_name_servers?: string[] | null;
  activated_on?: string | null; modified_on?: string; plan?: { name?: string };
  dnsRecords?: DnsRecord[]; dnsRecordCount?: number | null;
  ssl?: { mode?: string | null; minTlsVersion?: string | null; alwaysUseHttps?: string | null; certificates?: { id: string; type?: string; status?: string; hosts?: string[]; certificate_authority?: string; expires_on?: string | null }[] };
  routes?: { id: string; pattern: string; script?: string | null }[];
  nameserverMonitor?: { assigned: string[]; registrar: string[]; registrarSource: string; status: "matched" | "mismatch" | "unavailable" };
};
type Worker = { id: string; modified_on?: string; created_on?: string; usage_model?: string };
type Inventory = {
  status: "connected" | "not_configured" | "error";
  message?: string; source?: string; accountId?: string;
  zones: Zone[]; workers: Worker[]; checkedAt: string;
};
type Draft = { type: string; name: string; content: string; ttl: string; proxied: boolean };

const recordTypes = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "CAA"];
const statusTone = (value: string) => {
  const v = value.toLowerCase();
  if (v === "active" || v === "connected" || v === "matched" || v === "issued") return "is-good";
  if (v === "pending" || v === "initializing" || v === "mismatch") return "is-warn";
  return "is-muted";
};
const dateLabel = (value?: string | null) => value ? new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" }) : "—";

export default function DomainRegistryPage() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [recordFilter, setRecordFilter] = useState("all");
  const [recordQuery, setRecordQuery] = useState("");
  const [draft, setDraft] = useState<Draft>({ type: "A", name: "", content: "", ttl: "3600", proxied: false });
  const [dryRun, setDryRun] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/domain-registry", { cache: "no-store" });
      const payload = await response.json() as Partial<Inventory> & { error?: { message?: string } };
      // Normalize API error responses (for example, the existing ADMIN guard returns
      // { error: { message } }) so the UI never dereferences missing inventory arrays.
      const data: Inventory = {
        status: payload.status === "connected" || payload.status === "not_configured" ? payload.status : "error",
        message: payload.message || payload.error?.message,
        source: payload.source,
        accountId: payload.accountId,
        zones: Array.isArray(payload.zones) ? payload.zones : [],
        workers: Array.isArray(payload.workers) ? payload.workers : [],
        checkedAt: typeof payload.checkedAt === "string" ? payload.checkedAt : new Date().toISOString()
      };
      setInventory(data);
      if (!response.ok || data.status === "error") setError(data.message || "Cloudflare inventory could not be loaded.");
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
  const selectedZone = zones.find(zone => zone.id === selectedId) ?? zones[0] ?? null;
  const records = useMemo(() => (selectedZone?.dnsRecords ?? []).filter(record => {
    const matchesType = recordFilter === "all" || record.type === recordFilter;
    const haystack = `${record.type} ${record.name} ${record.content}`.toLowerCase();
    return matchesType && haystack.includes(recordQuery.trim().toLowerCase());
  }), [selectedZone, recordFilter, recordQuery]);
  const active = zones.filter(zone => zone.status === "active").length;
  const pending = zones.filter(zone => zone.status === "pending").length;
  const workerCount = inventory?.workers.length ?? 0;

  const updateDraft = (patch: Partial<Draft>) => {
    setDraft(current => ({ ...current, ...patch }));
    setDryRun(false); setConfirmed(false);
  };
  const createDryRun = () => {
    if (!selectedZone || !draft.name.trim() || !draft.content.trim()) return;
    setDryRun(true); setConfirmed(false);
  };

  return <main className="shell domain-page">
    <div className="domain-breadcrumb"><Link href="/dashboard">Workspace</Link><span>/</span><span>Domain Manager</span></div>
    <section className="domain-hero">
      <div>
        <div className="eyebrow">INFRASTRUCTURE / DOMAIN CONTROL</div>
        <h1>Domain Registry<span>.</span></h1>
        <p>Inspect domain delegation, DNS records, TLS posture and Worker routing from one read-only workspace.</p>
      </div>
      <div className="domain-hero-actions">
        <span className={`domain-connection ${inventory?.status === "connected" ? "is-good" : "is-muted"}`}><i />{inventory?.status === "connected" ? "CLOUDFLARE CONNECTED" : inventory?.status === "not_configured" ? "READ-ONLY LINK NOT CONFIGURED" : loading ? "CHECKING CONNECTION" : "CONNECTION UNAVAILABLE"}</span>
        <button className="button" onClick={() => void refresh()} disabled={loading}>{loading ? "Checking…" : "↻ Refresh inventory"}</button>
      </div>
    </section>

    <section className="domain-stat-grid" aria-label="Domain inventory summary">
      <article><small>REGISTERED ZONES</small><strong>{loading ? "—" : zones.length}</strong><span>Cloudflare zone inventory</span></article>
      <article><small>ACTIVE</small><strong>{loading ? "—" : active}</strong><span>Active in Cloudflare</span></article>
      <article><small>PENDING</small><strong>{loading ? "—" : pending}</strong><span>Awaiting delegation</span></article>
      <article><small>WORKERS</small><strong>{loading ? "—" : workerCount}</strong><span>Scripts in connected account</span></article>
    </section>

    <section className="domain-section">
      <div className="domain-section-head"><div><div className="eyebrow">01 / REGISTRY</div><h2>Your domains</h2><p>Live account inventory is read-only. Registrar delegation is checked separately through public RDAP data.</p></div><span className="domain-count">{filtered.length.toString().padStart(2,"0")} RECORDS</span></div>
      <div className="domain-toolbar">
        <label className="domain-search"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search domains…" aria-label="Search domains"/></label>
        <div className="domain-filters" aria-label="Filter zones">
          {["all","active","pending"].map(value => <button key={value} className={filter === value ? "is-selected" : ""} onClick={() => setFilter(value)}>{value.toUpperCase()}</button>)}
        </div>
      </div>
      {loading ? <div className="domain-empty"><span className="domain-loader" />Reading Cloudflare inventory…</div> :
        inventory?.status === "not_configured" ? <div className="domain-empty domain-setup"><div className="eyebrow">CONNECTION REQUIRED</div><h3>Read-only Cloudflare connection is not configured.</h3><p>{inventory.message}</p><div className="domain-secret-list"><code>CLOUDFLARE_API_TOKEN</code><code>CLOUDFLARE_ACCOUNT_ID</code></div><small>No authentication secret or API-key pepper is required for the UI shell. Live account inventory stays private and requires the existing administrator session plus a Cloudflare token scoped to Zone:Read, DNS:Read, Zone Settings:Read and Workers Routes:Read.</small></div> :
        error ? <div className="domain-empty"><strong>Inventory unavailable</strong><p>{error}</p></div> :
        filtered.length === 0 ? <div className="domain-empty">No domains match this view.</div> :
        <div className="domain-table-wrap"><table className="domain-table"><thead><tr><th>DOMAIN</th><th>REGISTRAR</th><th>ZONE STATUS</th><th>DNS RECORDS</th><th>SSL MODE</th><th>WORKER ROUTES</th><th>LAST UPDATED</th><th></th></tr></thead><tbody>
          {filtered.map(zone => <tr key={zone.id} className={selectedZone?.id === zone.id ? "is-current" : ""}><td><strong>{zone.name}</strong><small>{zone.plan?.name || "Cloudflare zone"}</small></td><td><span className="domain-mono">{zone.registrar || "RDAP unavailable"}</span></td><td><span className={`domain-status ${statusTone(zone.status)}`}>{zone.status}</span></td><td>{zone.dnsRecordCount ?? "—"}</td><td><span className="domain-mono">{zone.ssl?.mode?.toUpperCase() || "—"}</span></td><td>{zone.routes?.length ?? 0} routes</td><td>{dateLabel(zone.modified_on)}</td><td><button className="domain-view-button" onClick={() => { setSelectedId(zone.id); setRecordFilter("all"); setRecordQuery(""); }}>Inspect ↗</button></td></tr>)}
        </tbody></table></div>}
      <div className="domain-table-foot"><span>READ-ONLY · NO DNS MUTATIONS</span><span>LAST CHECK: {inventory?.checkedAt ? new Date(inventory.checkedAt).toLocaleString() : "—"}</span></div>
    </section>

    {selectedZone && inventory?.status === "connected" && <>
      <section className="domain-detail-section" id="domain-inspector">
        <div className="domain-section-head"><div><div className="eyebrow">02 / DOMAIN INSPECTOR</div><h2>{selectedZone.name}</h2><p>Read-only detail view from Cloudflare API and public RDAP lookup.</p></div><span className={`domain-status ${statusTone(selectedZone.status)}`}>{selectedZone.status}</span></div>
        <div className="domain-detail-grid">
          <article className="domain-panel domain-wide-panel">
            <div className="domain-panel-head"><div><div className="eyebrow">DNS / ZONE RECORDS</div><h3>DNS record viewer</h3></div><span>{selectedZone.dnsRecordCount ?? 0} RECORDS</span></div>
            <div className="domain-toolbar domain-record-toolbar">
              <label className="domain-search domain-record-search"><span>⌕</span><input value={recordQuery} onChange={event => setRecordQuery(event.target.value)} placeholder="Search type, hostname or value…" aria-label="Search DNS records"/></label>
              <div className="domain-filters">{["all", ...recordTypes].map(value => <button key={value} className={recordFilter === value ? "is-selected" : ""} onClick={() => setRecordFilter(value)}>{value.toUpperCase()}</button>)}</div>
            </div>
            {records.length ? <div className="domain-table-wrap"><table className="domain-table domain-dns-table"><thead><tr><th>TYPE</th><th>NAME</th><th>CONTENT / VALUE</th><th>TTL</th><th>PROXY</th></tr></thead><tbody>{records.map(record => <tr key={record.id}><td><span className="domain-record-type">{record.type}</span></td><td className="domain-mono">{record.name}</td><td className="domain-mono domain-record-content">{record.content}{record.priority !== undefined ? ` · priority ${record.priority}` : ""}</td><td>{record.ttl === 1 ? "Auto" : record.ttl}</td><td>{record.proxied ? <span className="domain-status is-good">PROXIED</span> : <span className="domain-status is-muted">DNS ONLY</span>}</td></tr>)}</tbody></table></div> : <div className="domain-subtle domain-empty-inline">No records found for this filter, or DNS:Read permission is unavailable.</div>}
          </article>
          <article className="domain-panel">
            <div className="eyebrow">NAMESERVER MONITOR</div><h3>Registrar delegation</h3><div className="domain-kv"><span>Registrar</span><strong>{selectedZone.registrar || "Not published by RDAP"}</strong></div>
            <span className={`domain-status ${statusTone(selectedZone.nameserverMonitor?.status ?? "unavailable")}`}>{(selectedZone.nameserverMonitor?.status ?? "unavailable").toUpperCase()}</span>
            <div className="domain-ns-group"><small>REGISTRAR / PUBLIC RDAP</small>{selectedZone.nameserverMonitor?.registrar.length ? selectedZone.nameserverMonitor.registrar.map(ns => <code key={ns}>{ns}</code>) : <span className="domain-subtle">No RDAP nameservers returned.</span>}</div>
            <div className="domain-ns-group"><small>CLOUDFLARE ASSIGNED</small>{selectedZone.nameserverMonitor?.assigned.length ? selectedZone.nameserverMonitor.assigned.map(ns => <code key={ns}>{ns}</code>) : <span className="domain-subtle">No assigned nameservers returned.</span>}</div>
            <p className="domain-note">Comparison uses registrar nameservers published in RDAP against the nameservers assigned by Cloudflare. It does not change delegation.</p>
          </article>
          <article className="domain-panel">
            <div className="eyebrow">SSL / TLS SECURITY</div><h3>SSL/TLS center</h3>
            <div className="domain-kv"><span>Encryption mode</span><strong>{selectedZone.ssl?.mode?.toUpperCase() ?? "Unavailable"}</strong></div>
            <div className="domain-kv"><span>Minimum TLS</span><strong>{selectedZone.ssl?.minTlsVersion ?? "Unavailable"}</strong></div>
            <div className="domain-kv"><span>Always use HTTPS</span><strong>{selectedZone.ssl?.alwaysUseHttps ?? "Unavailable"}</strong></div>
            <div className="domain-cert-list"><small>CERTIFICATE PACKS</small>{selectedZone.ssl?.certificates?.length ? selectedZone.ssl.certificates.map(cert => <div key={cert.id}><strong>{cert.type ?? "Certificate"} · {cert.status ?? "Unknown"}</strong><span>{cert.hosts?.join(", ") || "Hostnames not returned"}</span><span>{cert.certificate_authority ?? "CA unavailable"} · expires {dateLabel(cert.expires_on)}</span></div>) : <span className="domain-subtle">No certificate packs returned, or SSL:Read permission is unavailable.</span>}</div>
          </article>
          <article className="domain-panel">
            <div className="eyebrow">WORKER ROUTING</div><h3>Route bindings</h3>
            {selectedZone.routes?.length ? selectedZone.routes.map(route => <div className="domain-worker-row" key={route.id}><div><strong>{route.pattern}</strong><small>{route.script || "No script assigned"}</small></div><span className="domain-status is-good">READ ONLY</span></div>) : <div className="domain-subtle">No Worker routes found.</div>}
          </article>
        </div>
      </section>

      <section className="domain-dryrun-section">
        <div className="domain-section-head"><div><div className="eyebrow">03 / CHANGE CONTROL</div><h2>DNS change workspace</h2><p>Prepare a proposed record change and inspect the dry-run summary. No Cloudflare write endpoint is connected.</p></div><span className="domain-status is-warn">EXECUTION DISABLED</span></div>
        <div className="domain-dryrun-grid">
          <form className="domain-panel domain-draft-form" onSubmit={event => { event.preventDefault(); createDryRun(); }}>
            <div className="eyebrow">PROPOSED DNS RECORD</div>
            <label>Record type<select value={draft.type} onChange={event => updateDraft({ type: event.target.value })}>{recordTypes.map(type => <option key={type}>{type}</option>)}</select></label>
            <label>Name<input value={draft.name} onChange={event => updateDraft({ name: event.target.value })} placeholder="@ or api.example.com" required /></label>
            <label>Content / value<input value={draft.content} onChange={event => updateDraft({ content: event.target.value })} placeholder="IP address, target, or TXT value" required /></label>
            <label>TTL<select value={draft.ttl} onChange={event => updateDraft({ ttl: event.target.value })}><option value="1">Auto</option><option value="60">1 minute</option><option value="300">5 minutes</option><option value="900">15 minutes</option><option value="3600">1 hour</option><option value="14400">4 hours</option><option value="86400">1 day</option></select></label>
            <label className="domain-proxy-toggle"><input type="checkbox" checked={draft.proxied} onChange={event => updateDraft({ proxied: event.target.checked })}/> Proxy through Cloudflare (A / AAAA / CNAME only)</label>
            <button className="button domain-dryrun-button" type="submit" disabled={!draft.name.trim() || !draft.content.trim()}>Generate dry-run ↗</button>
          </form>
          <div className="domain-panel domain-dryrun-result">
            <div className="eyebrow">CHANGE LIFECYCLE</div>
            <div className="domain-lifecycle"><span className="is-current">01 <b>DRY-RUN</b></span><i></i><span className={confirmed ? "is-current" : ""}>02 <b>CONFIRM</b></span><i></i><span>03 <b>EXECUTE</b></span></div>
            {dryRun ? <div className="domain-dryrun-summary"><span className="domain-status is-warn">PREVIEW ONLY · NOT APPLIED</span><h3>{draft.type} record proposal</h3><div className="domain-kv"><span>Zone</span><strong>{selectedZone.name}</strong></div><div className="domain-kv"><span>Name</span><strong>{draft.name}</strong></div><div className="domain-kv"><span>Value</span><strong>{draft.content}</strong></div><div className="domain-kv"><span>TTL</span><strong>{draft.ttl === "1" ? "Auto" : `${draft.ttl}s`}</strong></div><div className="domain-kv"><span>Proxy</span><strong>{draft.proxied && ["A","AAAA","CNAME"].includes(draft.type) ? "Enabled" : "Disabled"}</strong></div><p className="domain-note">This is a client-side proposal only. It does not call Cloudflare and does not reserve or apply a change.</p><button type="button" className="button" onClick={() => setConfirmed(true)} disabled={confirmed}>{confirmed ? "Intent confirmed locally" : "Confirm intent (local only)"}</button><button type="button" className="domain-execute-disabled" disabled>Execute change — not enabled</button></div> : <div className="domain-empty domain-dryrun-empty">Fill in the record details to generate a local dry-run. Nothing is sent to Cloudflare.</div>}
          </div>
        </div>
      </section>
    </>}

    <section className="domain-lower-grid">
      <article className="domain-panel"><div className="eyebrow">04 / WORKER INVENTORY</div><h2>Compute scripts</h2><p>Worker scripts visible to the configured Cloudflare account.</p>{inventory?.workers.length ? inventory.workers.map(worker => <div className="domain-worker-row" key={worker.id}><div><strong>{worker.id}</strong><small>{worker.usage_model || "Standard"} runtime · updated {dateLabel(worker.modified_on)}</small></div><span className="domain-status is-good">DISCOVERED</span></div>) : <div className="domain-subtle">{loading ? "Loading scripts…" : "No Worker scripts returned."}</div>}</article>
      <article className="domain-panel"><div className="eyebrow">05 / CONTROL BOUNDARIES</div><h2>Safe by default</h2><ul className="domain-boundaries"><li><span>✓</span> GET-only Cloudflare requests</li><li><span>✓</span> Public RDAP comparison only</li><li><span>✓</span> No DNS record writes</li><li><span>✓</span> No nameserver changes</li><li><span>✓</span> No Worker deployment or routing writes</li><li><span>✓</span> No database migration</li></ul><p className="domain-note">The Execute action is intentionally disabled until a separately approved write-control implementation exists.</p></article>
    </section>
    <footer className="domain-footer"><span>OPECLAX DOMAIN MANAGER / REGISTRY 0.2</span><Link href="/">BACK TO PLATFORM ↗</Link></footer>
  </main>;
}
