"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type ProviderId = "openai" | "claude" | "codex";
type ProviderInfo = { id: ProviderId; name: string; configured: boolean; model: string; sharedCredential?: string };
type GatewayInfo = { enabled: boolean; providers: ProviderInfo[] };
type Task = "chat" | "code" | "reasoning" | "writing";
const PROVIDER_LABEL: Record<string, string> = { openai: "OpenAI", claude: "Claude", codex: "Codex", fusion: "OPCLAX Fusion" };

export default function UnifiedModelGateway() {
  const [status, setStatus] = useState<GatewayInfo | null>(null);
  const [provider, setProvider] = useState<"auto" | "fusion" | ProviderId>("auto");
  const [task, setTask] = useState<Task>("chat");
  const [prompt, setPrompt] = useState("");
  const [system, setSystem] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ output: string; provider: string; model: string; fallbackFrom?: string } | null>(null);
  const [error, setError] = useState("");
  const [checkedAt, setCheckedAt] = useState("");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/ai/gateway", { cache: "no-store" });
      if (!response.ok) throw new Error("Provider status could not be loaded.");
      setStatus(await response.json() as GatewayInfo);
      setCheckedAt(new Date().toLocaleTimeString());
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Gateway status unavailable."); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || prompt.trim().length < 3) return;
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/ai/gateway", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider, task, prompt, system: system.trim() || undefined })
      });
      const payload = await response.json() as { error?: { message?: string }; output?: string; provider?: string; model?: string; fallbackFrom?: string };
      if (!response.ok) throw new Error(payload.error?.message || "AI request failed.");
      setResult({ output: payload.output ?? "", provider: payload.provider ?? "", model: payload.model ?? "", fallbackFrom: payload.fallbackFrom });
    } catch (reason) { setError(reason instanceof Error ? reason.message : "AI request failed."); }
    finally { setBusy(false); await refresh(); }
  }

  const profiles = status?.providers ?? [
    { id: "openai" as const, name: "OpenAI", configured: false, model: "gpt-6.2-sol" },
    { id: "claude" as const, name: "Claude", configured: false, model: "claude-opus-5-5" },
    { id: "codex" as const, name: "Codex", configured: false, model: "gpt-5.3-codex", sharedCredential: "OPENAI_API_KEY" }
  ];

  return <section className="ai-section" id="opclax-gateway">
    <div className="ai-section-title"><div><span>08 / OPCLAX.AI · UNIFIED MODEL GATEWAY</span><h2>One interface. Multiple model families.</h2></div><span className={status?.enabled ? "ai-pill good" : "ai-pill"}>{status?.enabled ? "GATEWAY ENABLED" : "PREVIEW CONFIGURATION"}</span></div>
    <p className="ai-diagnostics-note">OPCLAX.AI is a model orchestration layer, not a newly trained foundation model. Auto selects one model with controlled fallback. Fusion explicitly runs OpenAI, Claude and Codex in parallel and presents all three outputs together; each vendor may bill its own usage.</p>
    <div className="opclax-provider-grid">{profiles.map(item => <article className="opclax-provider" key={item.id}>
      <div><b>{item.name}</b><span>{item.id === "codex" ? "OPENAI CODING MODEL" : item.id === "claude" ? "ANTHROPIC MODEL API" : "OPENAI RESPONSES API"}</span></div>
      <strong className={item.configured ? "configured" : ""}>{item.configured ? "KEY CONFIGURED" : "KEY NOT SET"}</strong>
      <small>{item.model}{item.sharedCredential ? " · shared OpenAI credential" : ""}</small>
    </article>)}</div>
    <div className="opclax-gateway-state"><span>GATEWAY STATE</span><b>{status?.enabled ? "READY FOR PROVIDER ROUTING" : "DISABLED UNTIL PREVIEW SECRETS ARE CONFIGURED"}</b><small>{status?.providers.filter(item => item.configured).length ?? 0} / 3 model profiles have credentials · {checkedAt ? "checked " + checkedAt : "checking status"}</small></div>
    <form className="opclax-playground" onSubmit={submit}>
      <div className="opclax-controls">
        <label>ROUTE<select value={provider} onChange={event => setProvider(event.target.value as "auto" | "fusion" | ProviderId)}><option value="auto">AUTO · controlled fallback</option><option value="fusion">OPCLAX FUSION · ALL 3 MODELS</option><option value="openai">OPENAI</option><option value="claude">CLAUDE</option><option value="codex">CODEX</option></select></label>
        <label>TASK<select value={task} onChange={event => setTask(event.target.value as Task)}><option value="chat">General chat</option><option value="code">Code generation</option><option value="reasoning">Reasoning</option><option value="writing">Writing</option></select></label>
      </div>
      <label className="ai-field-label">SYSTEM INSTRUCTION · OPTIONAL<textarea value={system} onChange={event => setSystem(event.target.value)} rows={2} maxLength={1200} placeholder="Set a role or output constraints…" /></label>
      <label className="ai-field-label">PROMPT<textarea value={prompt} onChange={event => setPrompt(event.target.value)} rows={5} maxLength={6000} placeholder="Ask OPCLAX.AI to reason, write or build…" required /></label>
      <div className="opclax-form-foot"><span>MAX 6,000 CHARACTERS · 5 REQUESTS / MINUTE / IP</span><button className="ai-run-button" type="submit" disabled={busy || !status?.enabled || (provider === "fusion" ? !status.providers.every(item => item.configured) : !status.providers.some(item => item.configured))}>{busy ? "ROUTING…" : "RUN OPCLAX.AI →"}</button></div>
    </form>
    {error && <div className="opclax-error" role="alert">{error}</div>}
    {result && <div className="ai-output"><div><span>OPCLAX.AI RESPONSE · {PROVIDER_LABEL[result.provider] ?? result.provider} / {result.model}</span>{result.fallbackFrom && <small>FALLBACK FROM {PROVIDER_LABEL[result.fallbackFrom] ?? result.fallbackFrom}</small>}</div><pre>{result.output}</pre></div>}
    <div className="opclax-secret-note"><b>PREVIEW SECRET CONFIGURATION</b><p>Set <code>OPCLAX_AI_ENABLED=true</code> and add <code>OPENAI_API_KEY</code> plus <code>ANTHROPIC_API_KEY</code> as Cloudflare Worker Preview secrets. Optional model overrides: <code>OPENAI_MODEL</code>, <code>OPENAI_CODEX_MODEL</code>, <code>ANTHROPIC_MODEL</code>. Do not place keys in Git, browser storage or chat.</p></div>
  </section>;
}
