"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

type Entry = { id: number; type: "command" | "output" | "error"; value: string };

const help = [
  "OKK SAFE TERMINAL",
  "",
  "Supported commands:",
  "  help                 Show this help",
  "  clear                Clear the screen",
  "  pwd                  Show virtual workspace path",
  "  ls                   List sample project files",
  "  cat README.md        Read the sample README",
  "  cat package.json     Read the sample package manifest",
  "  npm run              List project scripts",
  "  git status           Show a clearly-labelled sample status",
  "  date                 Show this browser's current time",
  "",
  "Safety: commands run in this browser only. No server shell, filesystem,",
  "GitHub write access, package installation, or arbitrary code execution."
].join("\n");

const samples: Record<string, string> = {
  "README.md": "# OKK\n\nDeveloper portal with Docs, Identity, API Keys, Usage and API Playground.\n\nThis terminal is a browser-only educational simulator.",
  "package.json": '{\n  "name": "okk-developer-platform",\n  "scripts": {\n    "dev": "next dev",\n    "build": "prisma generate && next build",\n    "test": "node --import tsx --test tests/*.test.ts"\n  }\n}'
};

function execute(raw: string): { value: string; type?: "error" } {
  const command = raw.trim().replace(/\s+/g, " ");
  switch (command) {
    case "": return { value: "" };
    case "help": return { value: help };
    case "pwd": return { value: "/workspace/okk (virtual path)" };
    case "ls": return { value: "README.md  package.json  app/  lib/  prisma/  migrations/  tests/  openapi/" };
    case "cat README.md": return { value: samples["README.md"] };
    case "cat package.json": return { value: samples["package.json"] };
    case "npm run": return { value: "dev · build · start · lint · typecheck · test · db:validate · cf:build · cf:preview · db:migrate:preview\n[Script names read from the project manifest; not executed]" };
    case "git status": return { value: "Browser simulator: repository status is not connected.\nNo Git commands were executed and no files were changed." };
    case "date": return { value: new Date().toString() };
    default: return { value: "Command blocked: this safe preview only accepts commands listed by 'help'.", type: "error" };
  }
}

export default function TerminalPage() {
  const [entries, setEntries] = useState<Entry[]>([
    { id: 1, type: "output", value: "OKK / DEVELOPER TERMINAL" },
    { id: 2, type: "output", value: "Restricted browser simulator · type help to begin." }
  ]);
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [counter, setCounter] = useState(3);
  const input = useRef<HTMLInputElement>(null);
  const suggestions = useMemo(() => ["help", "ls", "pwd", "npm run", "git status"], []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = command;
    const result = execute(raw);
    const next: Entry[] = [{ id: counter, type: "command", value: raw }];
    if (raw.trim() === "clear") {
      setEntries([]);
    } else {
      if (result.value) next.push({ id: counter + 1, type: result.type ?? "output", value: result.value });
      setEntries((current) => [...current, ...next]);
    }
    if (raw.trim()) setHistory((current) => [...current, raw]);
    setCounter((current) => current + next.length);
    setHistoryIndex(-1);
    setCommand("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault();
      const index = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(index);
      setCommand(history[index] ?? "");
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const index = Math.min(history.length, historyIndex + 1);
      setHistoryIndex(index);
      setCommand(history[index] ?? "");
    }
  }

  return (
    <main className="shell terminal-page">
      <header className="topbar">
        <Link className="wordmark" href="/">OKK<span> / TERMINAL</span></Link>
        <nav><Link href="/docs">Documentation</Link><Link href="/dashboard">Dashboard</Link><Link href="/playground">Playground</Link></nav>
      </header>
      <section className="page-head">
        <div className="eyebrow">DEVELOPER WORKSPACE / SAFE PREVIEW</div>
        <h1>Interactive Terminal</h1>
        <p>Explore documented project commands in a restricted browser environment. This page is intentionally not connected to a server shell.</p>
      </section>
      <section className="terminal-window" aria-label="Terminal simulator">
        <div className="terminal-bar"><span>okk@preview:/workspace/okk</span><span>SIMULATED · READ ONLY</span></div>
        <div className="terminal-output" aria-live="polite">
          {entries.map((entry) => entry.type === "command" ? (
            <div className="terminal-command" key={entry.id}><span>okk@preview</span><i>:$</i> {entry.value}</div>
          ) : (
            <pre className={entry.type === "error" ? "terminal-error" : "terminal-result"} key={entry.id}>{entry.value}</pre>
          ))}
        </div>
        <form className="terminal-form" onSubmit={submit}>
          <label htmlFor="okk-terminal-input"><span>okk@preview</span><i>:$</i></label>
          <input ref={input} id="okk-terminal-input" value={command} onChange={(event) => setCommand(event.target.value)} onKeyDown={onKeyDown} placeholder="Type help and press Enter" autoComplete="off" autoCapitalize="off" spellCheck={false} />
          <button type="submit">RUN</button>
        </form>
      </section>
      <div className="terminal-shortcuts">
        {suggestions.map((item) => <button key={item} type="button" onClick={() => { setCommand(item); input.current?.focus(); }}>{item}</button>)}
        <button type="button" onClick={() => { setEntries([]); setCommand(""); }}>CLEAR SCREEN</button>
      </div>
      <aside className="terminal-notice">
        <strong>Security boundary</strong>
        <p>This is a client-side command simulator. It cannot execute arbitrary shell commands, spawn processes, install packages, access device files, read secrets, or modify GitHub. A real terminal requires an authenticated, isolated execution service with quotas, timeouts, network controls and audit logs.</p>
      </aside>
    </main>
  );
}
