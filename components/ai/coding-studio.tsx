"use client";

import { useState, type FormEvent } from "react";

type CodingMode = "complete" | "explain" | "debug" | "refactor" | "tests" | "docs" | "security";
type CodingResult = { output: string; provider?: string; model?: string; fallbackFrom?: string };

const MODES: Array<{ id: CodingMode; label: string; description: string; instruction: string }> = [
  { id: "complete", label: "Code completion", description: "Continue an implementation from the current context.", instruction: "Act as a senior software engineer. Complete the code from the supplied context. Preserve existing conventions, explain assumptions, and return production-conscious code." },
  { id: "explain", label: "Explain code", description: "Understand unfamiliar code, control flow and design decisions.", instruction: "Explain the supplied code for a developer. Cover purpose, control flow, dependencies, edge cases and complexity. Do not invent behavior not shown in the code." },
  { id: "debug", label: "Debug & fix", description: "Trace likely causes and propose a minimal, testable fix.", instruction: "Debug the supplied code and error. Identify the most likely root cause, show a minimal patch, and provide regression tests. Distinguish confirmed facts from hypotheses." },
  { id: "refactor", label: "Refactor", description: "Improve readability, maintainability and performance.", instruction: "Refactor the supplied code while preserving behavior. Explain the changes, compatibility implications and any trade-offs. Avoid unnecessary abstractions." },
  { id: "tests", label: "Generate tests", description: "Create unit and edge-case tests for the implementation.", instruction: "Write focused automated tests for the supplied code. Include happy paths, boundary cases, invalid input and failure handling. Use the testing framework evident from the context; otherwise state your assumption." },
  { id: "docs", label: "Code documentation", description: "Generate comments, API docs and usage examples.", instruction: "Create accurate developer documentation for the supplied code, including purpose, parameters, return values, errors and concise usage examples. Do not document behavior that is not evidenced." },
  { id: "security", label: "Security review", description: "Inspect trust boundaries, validation and common vulnerabilities.", instruction: "Perform a defensive code security review. Identify concrete risks, affected inputs and trust boundaries, severity, and actionable mitigations. Include tests for the fixes. Do not claim a clean audit without evidence." }
];

export default function AICodingStudio() {
  const [mode, setMode] = useState<CodingMode>("complete");
  const [language, setLanguage] = useState("TypeScript");
  const [context, setContext] = useState("");
  const [goal, setGoal] = useState("");
  const [provider, setProvider] = useState("auto");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CodingResult | null>(null);

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || context.trim().length < 3) return;
    setBusy(true); setError(""); setResult(null);
    const selected = MODES.find(item => item.id === mode)!;
    const prompt = [
      "Coding task: " + selected.label,
      "Language / stack: " + language,
      "Developer goal: " + (goal.trim() || "Use the supplied context and state any assumptions."),
      "Source context:",
      context.trim()
    ].join("\n\n");
    try {
      const response = await fetch("/api/ai/gateway", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider, task: "code", prompt, system: selected.instruction })
      });
      const payload = await response.json() as CodingResult & { error?: { message?: string } };
      if (!response.ok) throw new Error(payload.error?.message || "Coding request failed.");
      setResult(payload);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Coding request failed.");
    } finally { setBusy(false); }
  }

  return <section className="ai-section" id="ai-coding-studio">
    <div className="ai-section-title"><div><span>09 / AI CODING STUDIO</span><h2>Build, understand & improve code</h2></div><span className="ai-section-note">LLM-POWERED WORKFLOW</span></div>
    <p className="ai-diagnostics-note">A coding assistant layer for natural-language development and in-editor workflows. Select a focused task, provide relevant code and constraints, then route it through OPCLAX.AI. This Preview provides prompt-based assistance; it does not yet install an IDE extension or read a repository automatically.</p>
    <div className="opclax-coding-modes">{MODES.map(item => <button type="button" key={item.id} className={mode === item.id ? "active" : ""} onClick={() => setMode(item.id)}><b>{item.label}</b><small>{item.description}</small></button>)}</div>
    <form className="opclax-playground" onSubmit={run}>
      <div className="opclax-controls">
        <label>MODEL ROUTE<select value={provider} onChange={event => setProvider(event.target.value)}><option value="auto">AUTO · recommended</option><option value="openai">OPENAI</option><option value="claude">CLAUDE</option><option value="codex">CODEX · coding profile</option><option value="fusion">OPCLAX FUSION · all configured profiles</option></select></label>
        <label>LANGUAGE / STACK<select value={language} onChange={event => setLanguage(event.target.value)}>{["TypeScript","JavaScript","Python","Go","Rust","Java","C#","PHP","SQL","HTML / CSS","Other / mixed"].map(value => <option key={value}>{value}</option>)}</select></label>
      </div>
      <label className="ai-field-label">BUSINESS LOGIC / EXPECTED CHANGE<input value={goal} onChange={event => setGoal(event.target.value)} maxLength={1200} placeholder="Describe what the code should do, constraints and expected behavior…" /></label>
      <label className="ai-field-label">CODE / ERROR / PROJECT CONTEXT<textarea value={context} onChange={event => setContext(event.target.value)} rows={10} maxLength={4500} required placeholder="Paste code, stack trace, test output or a focused project excerpt…" /></label>
      <div className="opclax-form-foot"><span>MAX 4,500 CONTEXT CHARS · REVIEW OUTPUT BEFORE SHIPPING</span><button className="ai-run-button" type="submit" disabled={busy || context.trim().length < 3}>{busy ? "ANALYZING…" : "RUN CODING ASSISTANT →"}</button></div>
    </form>
    {error && <div className="opclax-error" role="alert">{error}</div>}
    {result && <div className="ai-output"><div><span>CODING RESULT · {result.provider ?? "OPCLAX"} / {result.model ?? "MODEL"}</span>{result.fallbackFrom && <small>FALLBACK FROM {result.fallbackFrom}</small>}</div><pre>{result.output}</pre></div>}
    <div className="opclax-coding-explainer">
      <div className="opclax-coding-explainer-head"><span>HOW AI CODING ASSISTANTS WORK</span><h3>Natural language in. Reviewed code out.</h3><p>LLMs predict and generate code from learned patterns and the context supplied by the developer. NLP helps interpret intent, constraints and technical language. Output quality depends on context, model capability and the quality of its training data.</p></div>
      <div className="opclax-coding-flow"><div><b>01 / CONTEXT</b><strong>Code + intent</strong><small>Provide source, errors, framework and expected behavior.</small></div><div><b>02 / MODEL</b><strong>LLM + NLP</strong><small>Interpret the request and generate candidate solutions.</small></div><div><b>03 / VALIDATION</b><strong>Tests + review</strong><small>Run tests, static analysis, license and security checks.</small></div><div><b>04 / DELIVERY</b><strong>Developer approval</strong><small>Only reviewed changes move toward production.</small></div></div>
      <div className="opclax-coding-audience"><article><span>FOR BEGINNERS</span><b>Learn while building</b><p>Code completion, error explanations, inline guidance and step-by-step examples help developers learn syntax, debugging and core concepts.</p></article><article><span>FOR EXPERIENCED TEAMS</span><b>Accelerate engineering</b><p>Generate unit tests, explain unfamiliar modules, improve documentation, refactor safely and review security-sensitive code.</p></article></div>
      <p className="ai-diagnostics-note">AI output can be inaccurate, insecure, outdated or license-sensitive. Treat suggestions as untrusted changes: verify behavior, inspect dependencies and provenance, run comprehensive tests and keep a human developer responsible for the final decision.</p>
    </div>
    <div className="opclax-coding-principles"><b>HUMAN-IN-THE-LOOP QUALITY GATE</b><div><span>01 · Verify correctness with tests</span><span>02 · Review dependencies and licenses</span><span>03 · Run static analysis and security scans</span><span>04 · Developer approves every production change</span></div></div>
  </section>;
}
