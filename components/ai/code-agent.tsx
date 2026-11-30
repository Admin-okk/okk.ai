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
  const [repository,setRepository]=useState("zskbot/opeclax.ai");
  const [branch,setBranch]=useState("feat/okk-preview-isolated-20261128");
  const [paths,setPaths]=useState("");
  const [workflow,setWorkflow]=useState<Workflow>("analyze");
  const [goal,setGoal]=useState("");
  const [source,setSource]=useState("");
  const [route,setRoute]=useState("auto");
  const [busy,setBusy]=useState(false);
  const [loadingRepo,setLoadingRepo]=useState(false);
  const [repoMessage,setRepoMessage]=useState("");
  const [error,setError]=useState("");
  const [copyMessage,setCopyMessage]=useState("");
  const [loadedFiles,setLoadedFiles]=useState<Array<{path:string;content:string;truncated:boolean}>>([]);
  const [treeFiles,setTreeFiles]=useState<Array<{path:string;size:number}>>([]);
  const [treeQuery,setTreeQuery]=useState("");
  const [treeBusy,setTreeBusy]=useState(false);
  const [treeMessage,setTreeMessage]=useState("");
  const [selectedTreePaths,setSelectedTreePaths]=useState<string[]>([]);
  const [activeFile,setActiveFile]=useState("");
  const [patchReviewed,setPatchReviewed]=useState(false);
  const [output,setOutput]=useState<{output:string;provider?:string;model?:string;fallbackFrom?:string;workflow:Workflow}|null>(null);

  async function run(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy || source.trim().length<10 || goal.trim().length<5) return;
    if(!isValidRepositorySlug(repository)) {setError("Repository must use owner/name format.");return;}
    setBusy(true);setError("");setOutput(null);setCopyMessage("");setPatchReviewed(false);
    const selected=WORKFLOWS.find(item=>item.id===workflow)!;
    let prompt: string;
    try {
      prompt = buildCodeAgentPrompt({repository,branch,paths,objective:goal,workflow:selected.title,source});
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Invalid Code Agent context.");
      setBusy(false);
      return;
    }
    try {
      const response=await fetch("/api/ai/gateway",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({provider:route,task:"code",prompt,system:selected.instruction})});
      const payload=await response.json() as {output?:string;provider?:string;model?:string;fallbackFrom?:string;error?:{message?:string}};
      if(!response.ok) throw new Error(payload.error?.message||"Code Agent request failed.");
      setOutput({output:payload.output??"",provider:payload.provider,model:payload.model,fallbackFrom:payload.fallbackFrom,workflow});
    } catch(reason) {setError(reason instanceof Error?reason.message:"Code Agent request failed.");}
    finally {setBusy(false);}
  }

  return <section className="ai-section" id="opclax-code-agent">
    <div className="ai-section-title"><div><span>10 / OPCLAX CODE AGENT</span><h2>Repository-aware engineering workflow</h2></div><span className="ai-pill">DRAFT MODE</span></div>
    <p className="ai-diagnostics-note">Scope a repository and branch, load up to eight explicitly selected files from GitHub, or paste a diff/log. The Agent can analyze, draft a patch, design tests and review security without writing to your repository.</p>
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
      <div className="opclax-agent-load-row"><button type="button" onClick={async()=>{
        if(treeBusy||!isValidRepositorySlug(repository)||!branch.trim()){setTreeMessage("Enter a valid repository and branch/ref first.");return;}
        setTreeBusy(true);setTreeMessage("");
        try{
          const response=await fetch("/api/ai/code-agent/tree",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({repository,ref:branch})});
          const payload=await response.json() as {files?:Array<{path:string;size:number}>;truncated?:boolean;error?:{message?:string}};
          if(!response.ok)throw new Error(payload.error?.message||"Repository tree could not be loaded.");
          setTreeFiles(payload.files??[]);
          setSelectedTreePaths([]);
          setTreeMessage("Indexed "+(payload.files?.length??0)+" safe source paths"+(payload.truncated?" · GitHub tree response was truncated":""));
        }catch(reason){setTreeMessage(reason instanceof Error?reason.message:"Repository tree request failed.");}
        finally{setTreeBusy(false);}
      }} disabled={treeBusy} className="opclax-agent-load-button">{treeBusy?"INDEXING TREE…":"BROWSE REPOSITORY TREE ↗"}</button><button type="button" onClick={async()=>{
        if(loadingRepo||!isValidRepositorySlug(repository)||!branch.trim()||!paths.trim()){setRepoMessage("Enter a valid repository, branch and comma-separated file paths first.");return;}
        const selectedPaths=paths.split(",").map(value=>value.trim()).filter(Boolean);
        if(selectedPaths.length>8){setRepoMessage("Load up to 8 files at a time.");return;}
        setLoadingRepo(true);setRepoMessage("");
        try{
          const response=await fetch("/api/ai/code-agent/repository",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({repository,ref:branch,paths:selectedPaths})});
          const payload=await response.json() as {files?:Array<{path:string;content:string;truncated:boolean}>;error?:{message?:string};totalChars?:number;truncated?:boolean};
          if(!response.ok)throw new Error(payload.error?.message||"Repository files could not be loaded.");
          const joined=(payload.files??[]).map(file=>"// FILE: "+file.path+"\n"+file.content).join("\n\n");
          const files=payload.files??[];
          setLoadedFiles(files);
          setActiveFile(files[0]?.path??"");
          setSource(joined.slice(0,3600));
          setRepoMessage("Loaded "+files.length+" file(s) · "+(payload.totalChars??0)+" source characters"+(payload.truncated||joined.length>3600?" · context truncated to fit the model prompt":""));
        }catch(reason){setRepoMessage(reason instanceof Error?reason.message:"Repository load failed.");}
        finally{setLoadingRepo(false);}
      }} disabled={loadingRepo} className="opclax-agent-load-button">{loadingRepo?"LOADING REPOSITORY…":"LOAD SELECTED FILES FROM GITHUB ↗"}</button><small>Requires a signed-in Preview session. Public repositories work without a token; private repositories require the server-side GITHUB_TOKEN secret.</small></div>
      {treeMessage&&<p className="opclax-agent-repo-message" role="status">{treeMessage}</p>}
      {treeFiles.length>0&&<div className="opclax-tree-browser">
        <div className="opclax-tree-toolbar"><strong>REPOSITORY TREE</strong><input aria-label="Filter repository files" value={treeQuery} onChange={event=>setTreeQuery(event.target.value)} placeholder="Filter paths…" /><span>{selectedTreePaths.length}/8 SELECTED</span></div>
        <div className="opclax-tree-list">{treeFiles.filter(file=>file.path.toLowerCase().includes(treeQuery.toLowerCase())).slice(0,120).map(file=><label key={file.path}><input type="checkbox" checked={selectedTreePaths.includes(file.path)} disabled={!selectedTreePaths.includes(file.path)&&selectedTreePaths.length>=8} onChange={event=>{
          const next=event.target.checked?[...selectedTreePaths,file.path]:selectedTreePaths.filter(path=>path!==file.path);
          setSelectedTreePaths(next);setPaths(next.join(", "));
        }}/><span>{file.path}</span><small>{file.size.toLocaleString()} B</small></label>)}</div>
        <small className="opclax-tree-hint">Showing up to 120 matching paths. Select at most 8 files, then load their source above.</small>
      </div>}
      {repoMessage&&<p className="opclax-agent-repo-message" role="status">{repoMessage}</p>}
      {loadedFiles.length>0&&<div className="opclax-workspace">
        <div className="opclax-file-tree"><div className="opclax-workspace-head">REPOSITORY FILES <span>{loadedFiles.length} SELECTED</span></div>
          {loadedFiles.map(file=><button type="button" key={file.path} className={activeFile===file.path?"active":""} onClick={()=>setActiveFile(file.path)}>{file.path}{file.truncated&&<i>TRUNCATED</i>}</button>)}
        </div>
        <div className="opclax-file-viewer"><div className="opclax-workspace-head">SOURCE VIEW <span>{activeFile||"NO FILE SELECTED"}</span></div>
          <pre>{loadedFiles.find(file=>file.path===activeFile)?.content??"Select a file to inspect its loaded source."}</pre>
        </div>
      </div>}
      <label className="ai-field-label">ENGINEERING OBJECTIVE<input value={goal} onChange={event=>setGoal(event.target.value)} maxLength={900} placeholder="What should be analyzed, changed or verified?" required /></label>
      <label className="ai-field-label">SOURCE FILES / DIFF / LOGS<textarea value={source} onChange={event=>setSource(event.target.value)} rows={11} maxLength={3600} placeholder="Paste the relevant source code, proposed diff, failing tests or build logs…" required /></label>
      <div className="opclax-form-foot"><span>CONTEXT MAX 3,600 CHARS · READ / PROPOSE ONLY</span><button className="ai-run-button" type="submit" disabled={busy||source.trim().length<10||goal.trim().length<5}>{busy?"AGENT WORKING…":"RUN CODE AGENT →"}</button></div>
    </form>
    {error&&<div className="opclax-error" role="alert">{error}</div>}
    {output&&<div className="ai-output"><div><span>AGENT OUTPUT · {output.provider??"OPCLAX"} / {output.model??"MODEL"}</span><div className="opclax-output-actions">{output.fallbackFrom&&<small>FALLBACK FROM {output.fallbackFrom}</small>}<button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(output.output);setCopyMessage("Output copied.");}catch{setCopyMessage("Clipboard unavailable in this browser.");}}}>COPY OUTPUT</button>{output.workflow==="patch"&&<button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(output.output);setPatchReviewed(true);setCopyMessage("Patch copied for manual review. No repository files were changed.");}catch{setCopyMessage("Clipboard unavailable in this browser.");}}}>COPY PATCH FOR REVIEW</button>}</div></div><pre className={output.workflow==="patch"?"opclax-diff-viewer":""}>{output.output}</pre>{output.workflow==="patch"&&<div className="opclax-approval-gate"><span>{patchReviewed?"PATCH COPIED · MANUAL REVIEW REQUIRED":"PATCH NOT APPLIED · REVIEW BEFORE USE"}</span><small>This is a review checkpoint only. It does not apply a diff, modify a file or create a commit.</small></div>}{copyMessage&&<small className="opclax-copy-status" role="status">{copyMessage}</small>}</div>}
    <div className="opclax-agent-safety"><b>SAFE CHANGE POLICY</b><p>Code Agent reads only the explicitly selected files through the authenticated server route. Private repositories require a server-side GITHUB_TOKEN. It does not execute generated code, write commits, push branches, open pull requests or deploy. Review every proposed change, run project checks and explicitly approve any future write-enabled workflow.</p></div>
  </section>;
}
