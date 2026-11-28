"use client";

import { useState, type FormEvent } from "react";
import { buildCodeAgentPrompt, isValidRepositorySlug } from "@/lib/ai/code-agent";

type Workflow = "analyze" | "patch" | "tests" | "security" | "review";
const WORKFLOWS: Array<{id:Workflow;title:string;description:string;instruction:string}> = [
  {id:"analyze",title:"Repository analysis",description:"Map architecture, dependencies, risks and likely entry points.",instruction:"Analyze the supplied repository context. Return an architecture summary, relevant files, dependency relationships, risks, and a prioritized implementation plan. Cite only paths present in the supplied context."},
  {id:"patch",title:"Draft code patch",description:"Propose a minimal diff without applying it.",instruction:"Propose a minimal unified diff for the requested change. Use only files and APIs evidenced in the supplied context. If essential source is missing, ask for it instead of inventing a patch. Do not claim the patch was applied."},
  {id:"tests",title:"Test plan & cases",description:"Generate regression coverage and edge-case scenarios.",instruction:"Create a focused test plan and test code for the requested change. Match the visible project test framework; otherwise state assumptions. Include regression, boundary and failure cases."},
  {id:"security",title:"Security audit",description:"Review trust boundaries, secrets, validation and dependency risks.",instruction:"Perform a defensive review of the supplied code. Identify concrete vulnerabilities, affected paths and inputs, severity, mitigations and regression tests. Do not claim a complete audit from partial context."},
  {id:"review",title:"Change review",description:"Review a proposed diff for correctness and maintainability.",instruction:"Review the supplied diff and context. Prioritize actionable findings by severity with file/line references only when present. Check correctness, backwards compatibility, tests, performance and security. If no diff is supplied, request one."}
];

export default function OPCLAXCodeAgent() {
  const [repository,setRepository]=useState("zskbot/okk.ai");
  const [branch,setBranch]=useState("feat/okk-preview-isolated-20261128");
  const [paths,setPaths]=useState("");
  const [workflow,setWorkflow]=useState<Workflow>("analyze");
  const [goal,setGoal]=useState("");
  const [source,setSource]=useState("");
  const [route,setRoute]=useState("auto");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [output,setOutput]=useState<{output:string;provider?:string;model?:string;fallbackFrom?:string}|null>(null);

  async function run(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy || source.trim().length<10 || goal.trim().length<5) return;
    if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository.trim())) {setError("Repository must use owner/name format.");return;}
    setBusy(true);setError("");setOutput(null);
    const selected=WORKFLOWS.find(item=>item.id===workflow)!;
    const prompt=[
      "Repository: "+repository.trim(),
      "Branch / ref: "+(branch.trim()||"not specified"),
      "Relevant paths: "+(paths.trim()||"not specified"),
      "Developer objective: "+goal.trim(),
      "Workflow: "+selected.title,
      "Repository source, diff or logs supplied by developer:",
      source.trim()
    ].join("\n\n");
    try {
      const response=await fetch("/api/ai/gateway",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({provider:route,task:"code",prompt,system:selected.instruction})});
      const payload=await response.json() as {output?:string;provider?:string;model?:string;fallbackFrom?:string;error?:{message?:string}};
      if(!response.ok) throw new Error(payload.error?.message||"Code Agent request failed.");
      setOutput({output:payload.output??"",provider:payload.provider,model:payload.model,fallbackFrom:payload.fallbackFrom});
    } catch(reason) {setError(reason instanceof Error?reason.message:"Code Agent request failed.");}
    finally {setBusy(false);}
  }

  return <section className="ai-section" id="opclax-code-agent">
    <div className="ai-section-title"><div><span>10 / OPCLAX CODE AGENT</span><h2>Repository-aware engineering workflow</h2></div><span className="ai-pill">DRAFT MODE</span></div>
    <p className="ai-diagnostics-note">Scope a repository and branch, provide relevant source files or a diff, then ask the Agent to analyze, draft a patch, design tests or review security. The current Preview does not fetch repository contents automatically; paste only the files needed for the task.</p>
    <div className="opclax-agent-steps"><div><b>01</b><strong>Scope</strong><small>Repository · branch · paths</small></div><div><b>02</b><strong>Understand</strong><small>Source context · objective</small></div><div><b>03</b><strong>Propose</strong><small>Plan · patch · tests</small></div><div><b>04</b><strong>Review</strong><small>Human approval gate</small></div></div>
    <div className="opclax-agent-workflows">{WORKFLOWS.map(item=><button type="button" key={item.id} className={workflow===item.id?"active":""} onClick={()=>setWorkflow(item.id)}><b>{item.title}</b><small>{item.description}</small></button>)}</div>
    <form className="opclax-playground" onSubmit={run}>
      <div className="opclax-controls">
        <label>REPOSITORY · OWNER/NAME<input value={repository} onChange={event=>setRepository(event.target.value)} maxLength={120} placeholder="owner/repository" /></label>
        <label>BRANCH / REF<input value={branch} onChange={event=>setBranch(event.target.value)} maxLength={160} placeholder="feature/branch-name" /></label>
      </div>
      <div className="opclax-controls">
        <label>RELEVANT FILE PATHS<input value={paths} onChange={event=>setPaths(event.target.value)} maxLength={700} placeholder="app/page.tsx, lib/engine.ts" /></label>
        <label>MODEL ROUTE<select value={route} onChange={event=>setRoute(event.target.value)}><option value="auto">AUTO · controlled fallback</option><option value="openai">OPENAI</option><option value="claude">CLAUDE</option><option value="codex">CODEX · coding profile</option><option value="fusion">OPCLAX FUSION</option></select></label>
      </div>
      <label className="ai-field-label">ENGINEERING OBJECTIVE<input value={goal} onChange={event=>setGoal(event.target.value)} maxLength={900} placeholder="What should be analyzed, changed or verified?" required /></label>
      <label className="ai-field-label">SOURCE FILES / DIFF / LOGS<textarea value={source} onChange={event=>setSource(event.target.value)} rows={11} maxLength={3600} placeholder="Paste the relevant source code, proposed diff, failing tests or build logs…" required /></label>
      <div className="opclax-form-foot"><span>CONTEXT MAX 3,600 CHARS · READ / PROPOSE ONLY</span><button className="ai-run-button" type="submit" disabled={busy||source.trim().length<10||goal.trim().length<5}>{busy?"AGENT WORKING…":"RUN CODE AGENT →"}</button></div>
    </form>
    {error&&<div className="opclax-error" role="alert">{error}</div>}
    {output&&<div className="ai-output"><div><span>AGENT OUTPUT · {output.provider??"OPCLAX"} / {output.model??"MODEL"}</span>{output.fallbackFrom&&<small>FALLBACK FROM {output.fallbackFrom}</small>}</div><pre>{output.output}</pre></div>}
    <div className="opclax-agent-safety"><b>SAFE CHANGE POLICY</b><p>Code Agent does not read private repositories automatically, execute generated code, write commits, push branches, open pull requests or deploy. Review every proposed change, run project checks and explicitly approve any future write-enabled workflow.</p></div>
  </section>;
}
