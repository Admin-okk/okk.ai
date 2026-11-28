"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

type Line = { id: number; kind: "input" | "output" | "error"; text: string };

const HELP = [
  "OKK browser terminal — safe command sandbox", "",
  "Available commands:",
  "  help                 Show this help",
  "  clear                Clear terminal output",
  "  pwd                  Show virtual workspace path",
  "  ls                   List sample workspace files",
  "  cat README.md        Read sample README",
  "  cat package.json     Read sample package manifest",
  "  git status           Show illustrative repository status",
  "  git branch           List illustrative branches",
  "  git log --oneline    Show illustrative commit history",
  "  npm run              List documented npm scripts",
  "  npm run dev           Show local development instructions",
  "  npm run build         Show build instructions",
  "  npm test              Show test instructions", "",
  "This is a browser-side learning sandbox. Output is illustrative.",
  "It does not execute arbitrary shell commands or access your device/repository."
].join("\n");

const FILES: Record<string, string> = {
  "README.md": "# OKK\n\nOpen-source developer platform.\n\n## Quick start\n\n    npm install\n    npm run dev\n\nOpen http://localhost:3000 in your local development environment.",
  "package.json": '{\n  "name": "okk-developer-platform",\n  "scripts": {\n    "dev": "next dev",\n    "build": "prisma generate && next build",\n    "test": "node --import tsx --test tests/security.test.ts"\n  }\n}'
};

function runCommand(raw: string): { output: string; kind?: "error" } {
  const command = raw.trim().replace(/\s+/g, " ");
  switch (command) {
    case "": return { output: "" };
    case "help": return { output: HELP };
    case "pwd": return { output: "/workspace/okk" };
    case "ls": return { output: "README.md  package.json  next.config.ts  app/  docs/  lib/  prisma/  tests/" };
    case "cat README.md":
    case "cat package.json": return { output: FILES[command.slice(4)] };
    case "git status": return { output: "On branch preview\nYour branch is up to date with 'origin/preview'.\n\nnothing to commit, working tree clean\n\n[Illustrative workspace state]" };
    case "git branch": return { output: "* preview\n  gh-pages\n  main\n\n[Illustrative branch list]" };
    case "git log":
    case "git log --oneline": return { output: "54cea93 fix(docs): restore Safari documentation rendering\n560cc02 fix(docs): restore page rendering\n\n[Illustrative history; not fetched live]" };
    case "npm run": return { output: "Lifecycle scripts included in okk-developer-platform:\n  dev\n  build\n  start\n  lint\n  typecheck\n  test" };
    case "npm run dev": return { output: "To start the real Next.js server in your own Node.js environment:\n\n  npm install\n  npm run dev\n\nThen open http://localhost:3000.\n\nThis browser sandbox does not start a server." };
    case "npm run build": return { output: "Build command: prisma generate && next build\n\nRun this in a Node.js 20.9+ environment with dependencies installed.\nNo build was executed in this browser sandbox." };
    case "npm test":
    case "npm run test": return { output: "Test command: node --import tsx --test tests/security.test.ts\n\nRun this in the project runtime to execute the actual test suite.\nNo tests were executed in this browser sandbox." };
    case "whoami": return { output: "okk-preview" };
    case "date": return { output: new Date().toISOString() };
    default: return { output: "Command not available in this safe browser sandbox. Type 'help' to see supported commands.", kind: "error" };
  }
}

export default function TerminalPage() {
  const [lines, setLines] = useState<Line[]>([
    { id: 1, kind: "output", text: "OKK TERMINAL / SAFE PREVIEW" },
    { id: 2, kind: "output", text: "Browser-side command sandbox. Type 'help' to begin." },
    { id: 3, kind: "output", text: "This preview does not run arbitrary shell commands or modify GitHub repositories." }
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [nextId, setNextId] = useState(4);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "end" }); }, [lines]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const command = value;
    if (command.trim() === "clear") {
      setLines([]);
      setValue("");
      setHistory((items) => [...items, command]);
      return;
    }
    const result = runCommand(command);
    const additions: Line[] = [{ id: nextId, kind: "input", text: command }];
    if (result.output) additions.push({ id: nextId + 1, kind: result.kind ?? "output", text: result.output });
    setLines((items) => [...items, ...additions]);
    setNextId((id) => id + additions.length);
    if (command.trim()) setHistory((items) => [...items, command]);
    setHistoryIndex(-1);
    setValue("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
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
    <main className="min-h-screen bg-[#050505] text-[#ededed] font-mono">
      <header className="h-14 border-b border-[#292929] flex items-center justify-between px-4 md:px-8">
        <Link href="/" className="text-sm tracking-wide">OKK <span className="text-[#777]">/ TERMINAL</span></Link>
        <nav className="flex items-center gap-5 text-xs text-[#aaa]">
          <Link href="/docs" className="hover:text-white">Docs</Link>
          <Link href="/playground" className="hover:text-white">API Playground</Link>
        </nav>
      </header>
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-[10px] tracking-[.24em] text-[#777] mb-3">DEVELOPER WORKSPACE / SANDBOX</div>
            <h1 className="text-2xl md:text-3xl tracking-tight">Interactive Terminal</h1>
            <p className="text-xs text-[#888] mt-3 max-w-2xl leading-6">Explore OKK command workflows in a restricted browser environment. Only the documented preview commands are accepted.</p>
          </div>
          <span className="border border-[#365c46] text-[#8bd3a5] px-3 py-1 text-[10px] tracking-widest">SAFE PREVIEW</span>
        </div>
        <div className="border border-[#303030] bg-[#090909]">
          <div className="h-10 border-b border-[#292929] flex items-center justify-between px-3 text-[10px] text-[#888]">
            <span>terminal — /workspace/okk</span><span>UTF-8 · bash-like</span>
          </div>
          <div className="h-[52vh] min-h-[340px] max-h-[620px] overflow-y-auto p-4 md:p-6 text-xs leading-6" onClick={() => inputRef.current?.focus()}>
            {lines.map((line) => (
              <div key={line.id} className="mb-2">
                {line.kind === "input" ? <div className="text-[#ededed]"><span className="text-[#72c58c]">okk@preview</span><span className="text-[#777]">:/workspace/okk$ </span>{line.text}</div> :
                  <pre className={"whitespace-pre-wrap break-words font-mono " + (line.kind === "error" ? "text-[#f08b8b]" : "text-[#aaa]")}>{line.text}</pre>}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={submit} className="border-t border-[#292929] px-4 py-3 flex items-center gap-2">
            <label htmlFor="terminal-command" className="shrink-0 text-xs"><span className="text-[#72c58c]">okk@preview</span><span className="text-[#777]">:$</span></label>
            <input ref={inputRef} id="terminal-command" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} autoComplete="off" autoCapitalize="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent outline-none text-xs text-white placeholder:text-[#555]" placeholder="Type help and press Enter" aria-label="Terminal command" />
            <button type="submit" className="border border-[#555] px-3 py-1 text-[10px] hover:bg-white hover:text-black">RUN</button>
          </form>
        </div>
        <div className="grid md:grid-cols-3 gap-3 mt-4">
          {[
            ["HELP", "help", "List supported commands"],
            ["WORKSPACE", "ls", "Inspect sample project files"],
            ["GIT STATUS", "git status", "View illustrative repository state"]
          ].map(([label, command, description]) => (
            <button key={command} onClick={() => { setValue(command); inputRef.current?.focus(); }} className="text-left border border-[#292929] p-3 hover:border-[#777]">
              <div className="text-[10px] text-[#ddd] mb-1">{label}</div><div className="text-[10px] text-[#777]">{description}</div>
            </button>
          ))}
        </div>
        <p className="text-[10px] leading-5 text-[#666] mt-5">Security boundary: this preview does not invoke a server shell, spawn processes, access files on your device, or run arbitrary input. Real container execution requires a separately provisioned isolated runtime and server-side authorization.</p>
      </section>
    <main className="shell terminal-page">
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
