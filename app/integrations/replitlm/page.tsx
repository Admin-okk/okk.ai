"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type Result = { text?: string; model?: string; error?: { message?: string } };

export default function ReplitLMPage() {
  const [prompt, setPrompt] = useState("def fibonacci(n):\n    ");
  const [maxNewTokens, setMaxNewTokens] = useState(128);
  const [temperature, setTemperature] = useState(0.2);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch("/api/integrations/replitlm/completions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt, maxNewTokens, temperature })
      });
      const data = await response.json() as Result;
      if (!response.ok) throw new Error(data.error?.message || "ReplitLM request failed");
      setResult(data);
    } catch (error) {
      setResult({ error: { message: error instanceof Error ? error.message : "Request failed" } });
    } finally {
      setLoading(false);
    }
  }

  return <main className="shell">
    <header className="topbar"><Link className="wordmark" href="/">OKK<span> / REPLITLM</span></Link><nav><Link href="/docs">Documentation</Link><Link href="/integrations/21st-labs">21st Labs</Link><Link href="/">Home</Link></nav></header>
    <section className="page-head">
      <div className="eyebrow">CODE MODEL / SELF-HOSTED INFERENCE</div>
      <h1>ReplitLM.</h1>
      <p>Code completion powered by the Replit code-v1-3b model. The model runs in a separate Python inference service; OKK forwards authenticated requests and never loads model weights inside the Cloudflare Worker.</p>
      <div className="actions"><a className="button" href="https://github.com/zskbot/ReplitLM" target="_blank" rel="noreferrer">Source repository ↗</a><a className="button" href="https://huggingface.co/replit/replit-code-v1-3b" target="_blank" rel="noreferrer">Model card ↗</a></div>
    </section>
    <section className="section">
      <div className="section-title"><div><div className="eyebrow">PLAYGROUND</div><h2>Complete a code prompt.</h2></div><p>Requires an authenticated OKK session or API key and a configured ReplitLM inference endpoint.</p></div>
      <form className="support-detail-content" onSubmit={generate}>
        <label htmlFor="replitlm-prompt">PROMPT</label>
        <textarea id="replitlm-prompt" value={prompt} onChange={event => setPrompt(event.target.value)} rows={10} maxLength={8000} required style={{width:"100%",background:"#080808",color:"var(--text)",border:"1px solid var(--line)",padding:16,font:"12px var(--mono)"}} />
        <div className="actions" style={{alignItems:"end",flexWrap:"wrap"}}>
          <label>MAX NEW TOKENS<br/><input type="number" min={1} max={512} value={maxNewTokens} onChange={event=>setMaxNewTokens(Number(event.target.value))}/></label>
          <label>TEMPERATURE<br/><input type="number" min={0} max={1.5} step={0.1} value={temperature} onChange={event=>setTemperature(Number(event.target.value))}/></label>
          <button className="button primary" type="submit" disabled={loading || !prompt.trim()}>{loading ? "GENERATING…" : "GENERATE CODE ↗"}</button>
        </div>
      </form>
      {result?.error ? <div className="notice" role="alert">{result.error.message}</div> : null}
      {result?.text ? <section className="section"><div className="eyebrow">MODEL OUTPUT · {result.model || "REPLITLM"}</div><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",border:"1px solid var(--line)",padding:18,background:"#080808"}}>{result.text}</pre></section> : null}
    </section>
    <section className="section"><div className="eyebrow">RUNTIME STATUS</div><p className="hint">This interface does not imply that a GPU runtime is deployed. Configure <code>REPLITLM_INFERENCE_URL</code> and <code>REPLITLM_INFERENCE_TOKEN</code> on the server, then deploy the bundled inference service to GPU-backed infrastructure.</p><p className="hint">Model weights and vocabulary are CC BY-SA 4.0; the upstream model implementation code is Apache 2.0. Review attribution and share-alike obligations before redistributing model derivatives.</p></section>
    <footer><span>OKK · REPLITLM CONNECTOR</span><span>INFERENCE RUNS OUTSIDE CLOUDFLARE WORKERS</span></footer>
  </main>;
}
