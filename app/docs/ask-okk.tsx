"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import styles from "./ask-okk.module.css";
type Source = { title: string; slug: string; category: string };
type Message = { role: "user" | "assistant"; content: string; sources?: Source[] };
const suggestions = ["How do I publish a documentation page?", "How does OPECLAX.AI API key authentication work?", "How do I troubleshoot a failed deployment?"];
export default function AskOkk() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function send(value = prompt) {
    const question = value.trim();
    if (!question || loading) return;
    setMessages((items) => [...items, { role: "user", content: question }]);
    setPrompt(""); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/support/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: question }) });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error?.message || "Ask OPECLAX.AI is temporarily unavailable.");
      setMessages((items) => [...items, { role: "assistant", content: data.answer, sources: data.sources || [] }]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Network error. Please try again."); }
    finally { setLoading(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void send(); }
  return <section className={styles.panel} aria-labelledby="ask-okk-title">
    <header className={styles.header}><div><small>DOCUMENTATION ASSISTANT / SELF-SERVICE</small><h2 id="ask-okk-title">Ask <span>OPECLAX.AI</span></h2><p>Answers grounded in reviewed OPECLAX.AI documentation.</p></div><b><i /> DOCS CONNECTED</b></header>
    {messages.length === 0 ? <div className={styles.welcome}><strong>What are you building today?</strong><p>Try a suggested question or ask in your own words.</p><div>{suggestions.map((item) => <button key={item} type="button" onClick={() => void send(item)}>{item} ↗</button>)}</div></div> : <div className={styles.transcript} aria-live="polite">{messages.map((item, index) => <article className={item.role === "user" ? styles.user : styles.bot} key={index}><small>{item.role === "user" ? "YOU" : "ASK OPECLAX.AI"}</small><p>{item.content}</p>{item.sources?.length ? <nav><b>DOCUMENTATION SOURCES</b>{item.sources.map((source) => <Link key={source.slug} href={"/docs/" + source.slug}>{source.category} / {source.title} ↗</Link>)}</nav> : null}</article>)}{loading ? <p className={styles.loading}>OPECLAX.AI is checking the documentation…</p> : null}</div>}
    {error ? <p className={styles.error} role="alert">{error}</p> : null}
    <form className={styles.composer} onSubmit={submit}><label className={styles.sr} htmlFor="ask-okk-input">Ask OPECLAX.AI</label><input id="ask-okk-input" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask about APIs, setup, errors or workflows…" maxLength={1200} disabled={loading}/><button disabled={loading || !prompt.trim()}>{loading ? "SEARCHING" : "ASK OPECLAX.AI"} ↗</button></form>
    <footer><span>REVIEWED DOCS ONLY</span><Link href="/support">OPEN SUPPORT CENTER ↗</Link></footer>
  </section>;
}
