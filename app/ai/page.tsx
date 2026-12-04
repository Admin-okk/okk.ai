"use client";

import { useCallback,useEffect,useMemo,useState,type FormEvent } from "react";
import { AIEngine,AIProviderRegistry,BrowserBuiltInAIProvider,AI_TASK_DEFINITIONS,AI_TASKS,type AIEngineEvent,type AICapability,type AITask } from "@/lib/ai";
import UnifiedModelGateway from "@/components/ai/unified-model-gateway";
import AICodingStudio from "@/components/ai/coding-studio";
import OPCLAXCodeAgent from "@/components/ai/code-agent";

const TASKS:AITask[]=["translate","summarize","prompt","rewrite","proofread"];
const STATUS_LABEL:Record<string,string>={available:"READY",downloadable:"DOWNLOAD REQUIRED",downloading:"DOWNLOADING",unavailable:"UNAVAILABLE",unsupported:"UNSUPPORTED",unknown:"UNKNOWN"};
const TASK_HINT:Record<string,string>={translate:"Translate text between languages using the browser runtime.",summarize:"Create a concise summary of the supplied text.",prompt:"Run a general-purpose prompt with the on-device language model.",rewrite:"Rewrite text while following a tone or style instruction.",proofread:"Review text and return language corrections."};
function display(value:unknown):string{if(typeof value==="string")return value;try{return JSON.stringify(value,null,2)??String(value);}catch{return String(value);}}
function eventLabel(event:AIEngineEvent):string{if(event.type==="fallback")return "Fallback activated";if(event.type==="provider-skipped")return "Provider skipped";if(event.type==="provider-error")return "Provider error";return "Provider completed";}

export default function AIConsolePage(){
 const [provider,setProvider]=useState<BrowserBuiltInAIProvider|null>(null);
 const [engine,setEngine]=useState<AIEngine|null>(null);
 const [capabilities,setCapabilities]=useState<Partial<Record<AITask,AICapability>>>({});
 const [selected,setSelected]=useState<AITask>("translate");
 const [input,setInput]=useState("");
 const [instruction,setInstruction]=useState("");
 const [sourceLanguage,setSourceLanguage]=useState("en");
 const [targetLanguage,setTargetLanguage]=useState("es");
 const [allowDownload,setAllowDownload]=useState(false);
 const [busy,setBusy]=useState(false);
 const [refreshing,setRefreshing]=useState(false);
 const [output,setOutput]=useState("");
 const [error,setError]=useState("");
 const [elapsed,setElapsed]=useState<number|null>(null);
 const [events,setEvents]=useState<AIEngineEvent[]>([]);
 const [lastUpdated,setLastUpdated]=useState<string|null>(null);
 const [browserChecks,setBrowserChecks]=useState<Array<{name:string;status:string;detail:string}>>([]);
 const [adapterChecks,setAdapterChecks]=useState<Array<{name:string;status:string;detail:string}>>([]);
 const [checksRunning,setChecksRunning]=useState(false);
 const [checksAt,setChecksAt]=useState<string|null>(null);

 const refresh=useCallback(async(current:BrowserBuiltInAIProvider)=>{
  setRefreshing(true);
  try{const rows=await Promise.all(TASKS.map(task=>current.getCapability(task,task==="translate"?{sourceLanguage:"en",targetLanguage:"es"}:undefined)));setCapabilities(Object.fromEntries(rows.map(row=>[row.task,row])));setLastUpdated(new Date().toLocaleTimeString());}
  finally{setRefreshing(false);}
 },[]);

 useEffect(()=>{
  const localProvider=new BrowserBuiltInAIProvider();
  const registry=new AIProviderRegistry().register(localProvider);
  const localEngine=new AIEngine(registry,event=>setEvents(previous=>[event,...previous].slice(0,12)));
  setProvider(localProvider);setEngine(localEngine);void refresh(localProvider);
  return ()=>{void localProvider.disposeSessions();};
 },[refresh]);

 const runBrowserAdapterChecks=useCallback(async()=>{
  setChecksRunning(true);
  const browserRows:Array<{name:string;status:string;detail:string}>=[];
  const adapterRows:Array<{name:string;status:string;detail:string}>=[];
  try{
   const nav=navigator as Navigator & {gpu?:unknown;userAgentData?:{brands?:Array<{brand:string;version:string}>}};
   const ua=nav.userAgentData?.brands?.map(item=>item.brand).join(", ")||nav.userAgent;
   const browserName=nav.userAgent.includes("Edg/")?"Microsoft Edge":nav.userAgent.includes("Chrome/")?"Chrome":nav.userAgent.includes("Safari/")?"Safari":nav.userAgent.includes("Firefox/")?"Firefox":"Unknown browser";
   browserRows.push({name:"Browser identity",status:"PASS",detail:browserName+(ua?" · "+ua.slice(0,110):"")});
   browserRows.push({name:"Secure context",status:globalThis.isSecureContext?"PASS":"FAIL",detail:globalThis.isSecureContext?"HTTPS or trusted localhost context":"Browser AI APIs may be blocked outside secure contexts"});
   browserRows.push({name:"WebGPU",status:nav.gpu?"PASS":"UNSUPPORTED",detail:nav.gpu?"navigator.gpu is exposed":"WebGPU is not exposed in this browser context"});
   browserRows.push({name:"WebAssembly",status:typeof WebAssembly!=="undefined"?"PASS":"UNSUPPORTED",detail:typeof WebAssembly!=="undefined"?"WebAssembly runtime is available":"WebAssembly is unavailable"});
   browserRows.push({name:"Web Workers",status:typeof Worker!=="undefined"?"PASS":"UNSUPPORTED",detail:typeof Worker!=="undefined"?"Worker constructor is available":"Worker API is unavailable"});
   browserRows.push({name:"OffscreenCanvas",status:typeof OffscreenCanvas!=="undefined"?"PASS":"UNSUPPORTED",detail:typeof OffscreenCanvas!=="undefined"?"OffscreenCanvas is available":"OffscreenCanvas is not exposed"});
   browserRows.push({name:"IndexedDB",status:typeof indexedDB!=="undefined"?"PASS":"UNSUPPORTED",detail:typeof indexedDB!=="undefined"?"Local browser storage API is available":"IndexedDB is unavailable"});
   const aiApis=["LanguageModel","Translator","LanguageDetector","Summarizer","Writer","Rewriter","Proofreader"];
   const aiAvailable=aiApis.filter(name=>typeof (globalThis as unknown as Record<string,unknown>)[name]!=="undefined");
   browserRows.push({name:"Built-in AI APIs",status:aiAvailable.length?"PASS":"UNSUPPORTED",detail:aiAvailable.length?aiAvailable.join(", "):"No Chrome Built-in AI API constructors are exposed"});

   const apiByTask:Record<AITask,string>={translate:"Translator","detect-language":"LanguageDetector",summarize:"Summarizer",prompt:"LanguageModel",write:"Writer",rewrite:"Rewriter",proofread:"Proofreader"};
   const methodByTask:Record<AITask,string>={translate:"translate","detect-language":"detect",summarize:"summarize",prompt:"prompt",write:"write",rewrite:"rewrite",proofread:"proofread"};
   const mockRuntime:Record<string,unknown>={};
   for(const task of AI_TASKS){const method=methodByTask[task];mockRuntime[apiByTask[task]]={availability:async()=>"available",create:async()=>({[method]:async(text:string)=>"mock-output:"+text})};}
   const mockProvider=new BrowserBuiltInAIProvider({runtime:mockRuntime});
   for(const task of AI_TASKS){
    try{
     const capability=await mockProvider.getCapability(task);
     if(capability.status!=="available")throw new Error("Mock capability probe did not return available");
     const result=await mockProvider.execute({task,input:"okk-adapter-contract-check"});
     if(result.output!=="mock-output:okk-adapter-contract-check")throw new Error("Unexpected mock adapter output");
     adapterRows.push({name:AI_TASK_DEFINITIONS[task].label,status:"PASS",detail:"Capability → create session → execute → output validated"});
    }catch(error){adapterRows.push({name:AI_TASK_DEFINITIONS[task].label,status:"FAIL",detail:error instanceof Error?error.message:"Mock adapter check failed"});}
   }
   await mockProvider.disposeSessions();
   const registered=provider?.tasks??[];
   adapterRows.unshift({name:"Live provider registration",status:provider&&registered.length?"PASS":"FAIL",detail:provider?provider.id+" · "+registered.length+" task adapters":"Browser provider has not initialized"});
   adapterRows.push({name:"Live capability probe",status:capabilities&&Object.keys(capabilities).length?"PASS":"SKIPPED",detail:Object.keys(capabilities).length?"Current device capability results are shown in Provider Registry":"Refresh Provider Registry first"});
  }catch(error){browserRows.push({name:"Browser check runner",status:"FAIL",detail:error instanceof Error?error.message:"Browser checks could not complete"});}
  setBrowserChecks(browserRows);setAdapterChecks(adapterRows);setChecksAt(new Date().toLocaleTimeString());setChecksRunning(false);
 },[provider,capabilities]);

 const selectedCapability=capabilities[selected];
 const readyCount=TASKS.filter(task=>capabilities[task]?.status==="available").length;
 const downloadCount=TASKS.filter(task=>capabilities[task]?.status==="downloadable").length;
 const unsupportedCount=TASKS.filter(task=>["unsupported","unavailable"].includes(capabilities[task]?.status??"")).length;
 const providerState=useMemo(()=>{if(!provider)return "INITIALIZING";if(refreshing)return "SCANNING";if(readyCount>0)return "AVAILABLE";return "NO LOCAL MODEL";},[provider,refreshing,readyCount]);

 async function runTask(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!engine||!selectedCapability||busy)return;
  setBusy(true);setError("");setOutput("");setElapsed(null);
  const options:Record<string,unknown>={};
  if(selected==="translate"){if(sourceLanguage!=="auto")options.sourceLanguage=sourceLanguage;options.targetLanguage=targetLanguage;}
  if(selected==="rewrite"&&instruction.trim())options.tone=instruction.trim();
  if(selected==="prompt"&&instruction.trim())options.systemPrompt=instruction.trim();
  if(selected==="summarize"&&instruction.trim())options.sharedContext=instruction.trim();
  const started=performance.now();
  try{const result=await engine.execute({task:selected,input,options},{allowDownload});setOutput(display(result.output));setElapsed(Math.round(performance.now()-started));}
  catch(reason){setError(reason instanceof Error?reason.message:"The local AI task failed.");setElapsed(Math.round(performance.now()-started));}
  finally{setBusy(false);if(provider)await refresh(provider);}
 }

 return <main className="shell ai-console-page">
  <header className="ai-page-head"><div className="eyebrow">OPCLAX.AI / UNIFIED INTELLIGENCE / PREVIEW</div><div className="ai-head-grid"><div><h1>OPCLAX.AI Engine<span>.</span></h1><p>Inspect local providers, run browser-native AI tasks and trace controlled execution without sending prompts to a remote service.</p></div><div className="ai-runtime-state"><i className={readyCount>0?"is-ready":""}/><span>{providerState}</span><small>LOCAL RUNTIME</small></div></div><div className="ai-head-meta"><span>AI CORE / 0.1</span><span>ON-DEVICE FIRST</span><span>OPENAI / CLAUDE / CODEX ROUTING</span></div></header>

  <section className="ai-section" id="provider-registry"><div className="ai-section-title"><div><span>01 / PROVIDER REGISTRY</span><h2>Provider availability</h2></div><button type="button" onClick={()=>provider&&void refresh(provider)} disabled={!provider||refreshing}>{refreshing?"SCANNING…":"↻ REFRESH"}</button></div><div className="ai-provider-card"><div className="ai-provider-top"><div><b>Chrome Built-in AI</b><small>chrome-built-in · Browser runtime</small></div><span className={readyCount>0?"ai-pill good":"ai-pill"}>{providerState}</span></div><p>Native browser APIs. Capability is checked independently for each task on this device.</p><div className="ai-task-capabilities">{TASKS.map(task=>{const capability=capabilities[task];const status=capability?.status??"unknown";return <div className="ai-capability" key={task}><span>{AI_TASK_DEFINITIONS[task].label}</span><b className={status==="available"?"good":status==="downloadable"?"warn":""}>{STATUS_LABEL[status]??status}</b><small>{capability?.reason??(capability?"Capability check passed.":"Waiting for browser check.")}</small></div>;})}</div></div></section>

  <section className="ai-section" id="model-runtime"><div className="ai-section-title"><div><span>02 / MODEL RUNTIME</span><h2>Sessions & model state</h2></div><span className="ai-section-note">LIVE IN THIS TAB</span></div><div className="ai-metric-grid"><div><small>AVAILABLE TASKS</small><strong>{readyCount}<i> / 5</i></strong></div><div><small>DOWNLOAD REQUIRED</small><strong>{downloadCount}<i> / 5</i></strong></div><div><small>ACTIVE SESSIONS</small><strong>{provider?.activeSessionCount??0}</strong></div><div><small>UNAVAILABLE</small><strong>{unsupportedCount}<i> / 5</i></strong></div></div><div className="ai-runtime-foot"><span>MODEL DOWNLOADS ARE NEVER STARTED AUTOMATICALLY</span><span>{lastUpdated?"LAST CHECK "+lastUpdated:"WAITING FOR FIRST CHECK"}</span></div></section>

  <section className="ai-section" id="task-playground"><div className="ai-section-title"><div><span>03 / TASK PLAYGROUND</span><h2>Run a local task</h2></div><span className="ai-section-note">5 TASKS</span></div><div className="ai-playground"><nav className="ai-task-tabs" aria-label="AI tasks">{TASKS.map(task=><button type="button" key={task} className={selected===task?"active":""} onClick={()=>{setSelected(task);setOutput("");setError("");}}>{AI_TASK_DEFINITIONS[task].label}</button>)}</nav><form className="ai-task-form" onSubmit={runTask}><div className="ai-task-intro"><div><b>{AI_TASK_DEFINITIONS[selected].label}</b><span>{AI_TASK_DEFINITIONS[selected].stability.toUpperCase()}</span></div><p>{TASK_HINT[selected]}</p></div>
  {selected==="translate"&&<div className="ai-language-row"><label>FROM<input value={sourceLanguage} onChange={e=>setSourceLanguage(e.target.value)} placeholder="en"/></label><label>TO<input value={targetLanguage} onChange={e=>setTargetLanguage(e.target.value)} placeholder="en" required/></label></div>}
  {(selected==="rewrite"||selected==="prompt"||selected==="summarize")&&<label className="ai-field-label">{selected==="rewrite"?"REWRITE INSTRUCTION":selected==="prompt"?"SYSTEM INSTRUCTION (OPTIONAL)":"SUMMARY GUIDANCE (OPTIONAL)"}<input value={instruction} onChange={e=>setInstruction(e.target.value)} placeholder={selected==="rewrite"?"e.g. Make it concise and professional":selected==="prompt"?"Set optional context for the model":"e.g. Focus on key decisions"}/></label>}
  <label className="ai-field-label">INPUT<textarea value={input} onChange={e=>setInput(e.target.value)} rows={7} maxLength={50000} placeholder="Enter text to process on this device…" required/></label><div className="ai-form-foot"><label className="ai-opt-in"><input type="checkbox" checked={allowDownload} onChange={e=>setAllowDownload(e.target.checked)}/> Allow model download if this API reports downloadable</label><button className="ai-run-button" type="submit" disabled={busy||!selectedCapability||!["available","downloadable"].includes(selectedCapability.status)||(!allowDownload&&selectedCapability.status==="downloadable")}>{busy?"RUNNING…":"RUN TASK ↗"}</button></div></form>
  {(output||error)&&<div className={error?"ai-output error":"ai-output"}><div><span>{error?"EXECUTION ERROR":"MODEL OUTPUT"}</span>{elapsed!==null&&<small>{elapsed} ms</small>}</div><pre>{error||output}</pre></div>}</div></section>

  <section className="ai-section" id="fallback-monitor"><div className="ai-section-title"><div><span>04 / FALLBACK MONITOR</span><h2>Provider routing trace</h2></div><span className="ai-section-note">RETRYABLE ERRORS ONLY</span></div><div className="ai-fallback-grid"><div><small>PRIMARY PROVIDER</small><b>Chrome Built-in AI</b><span>Selected when the browser reports available.</span></div><div><small>FALLBACK PROVIDER</small><b>Not configured</b><span>No remote or secondary provider is registered in this Preview.</span></div><div><small>FALLBACK POLICY</small><b>Controlled</b><span>Only eligible provider failures or unavailable capabilities may trigger a switch. Invalid input and cancellation stop immediately.</span></div></div><div className="ai-event-log"><div className="ai-event-head"><b>EXECUTION EVENTS</b><span>{events.length} RECENT</span></div>{events.length===0?<p>No fallback events. A provider switch is recorded only when an alternate provider is actually selected.</p>:events.map((event,index)=><div className="ai-event-row" key={event.type+"-"+event.providerId+"-"+index}><span>{eventLabel(event)}</span><b>{event.providerId}</b><small>{event.task}{event.elapsedMs!==undefined?" · "+event.elapsedMs+" ms":""}{event.reason?" · "+event.reason:""}</small></div>)}</div></section>

  <section className="ai-section" id="privacy-controls"><div className="ai-section-title"><div><span>05 / PRIVACY CONTROLS</span><h2>Local-first boundary</h2></div><span className="ai-pill">LOCAL + REMOTE OPT-IN</span></div><div className="ai-privacy-panel"><div><b><i/> On-device processing priority</b><p>The Chrome Built-in AI playground stays on-device. The separate OPCLAX.AI gateway sends a prompt to the selected provider only after an explicit Run action and only when Preview secrets are configured.</p></div><ul><li>Remote gateway: disabled until explicitly enabled in Preview</li><li>Remote fallback: retryable failures only</li><li>Model download: requires explicit opt-in</li><li>Session disposal: performed when this page unmounts</li></ul></div></section>

  <section className="ai-section" id="diagnostics"><div className="ai-section-title"><div><span>06 / DIAGNOSTICS</span><h2>Runtime diagnostics</h2></div><button type="button" onClick={()=>provider&&void refresh(provider)} disabled={!provider||refreshing}>RUN DIAGNOSTICS ↻</button></div><div className="ai-diagnostics">{TASKS.map(task=>{const capability=capabilities[task];const status=capability?.status??"unknown";return <div key={task}><span>{AI_TASK_DEFINITIONS[task].label}</span><b className={status==="available"?"good":status==="downloadable"?"warn":""}>{STATUS_LABEL[status]??status}</b><small>{capability?.reason??"Awaiting browser API check"}</small></div>;})}</div><p className="ai-diagnostics-note">Execution duration is measured locally with the Performance API. Adapter errors are normalized by AIProviderError; diagnostic checks do not download models or transmit input.</p></section>
  <section className="ai-section" id="browser-adapter-checks"><div className="ai-section-title"><div><span>07 / BROWSER & ADAPTER CHECKS</span><h2>Compatibility & contract tests</h2></div><button type="button" onClick={()=>void runBrowserAdapterChecks()} disabled={checksRunning}>{checksRunning?"CHECKING…":"RUN CHECKS ↻"}</button></div><p className="ai-diagnostics-note">Browser checks inspect this tab&apos;s exposed APIs. Adapter checks use isolated mock sessions across all seven task adapters; they do not download models, invoke a real model or transmit prompts.</p><div className="ai-check-columns"><div className="ai-check-panel"><div className="ai-check-panel-head"><b>BROWSER COMPATIBILITY</b><span>{browserChecks.length} CHECKS</span></div>{browserChecks.length===0?<p>Run checks to inspect browser APIs, secure context and local execution primitives.</p>:browserChecks.map((item,index)=><div className="ai-check-row" key={item.name+index}><div><b>{item.name}</b><small>{item.detail}</small></div><strong className={item.status==="PASS"?"pass":item.status==="FAIL"?"fail":"skip"}>{item.status}</strong></div>)}</div><div className="ai-check-panel"><div className="ai-check-panel-head"><b>ADAPTER CONTRACT</b><span>{adapterChecks.length} CHECKS</span></div>{adapterChecks.length===0?<p>Run checks to validate provider registration and each mock adapter lifecycle.</p>:adapterChecks.map((item,index)=><div className="ai-check-row" key={item.name+index}><div><b>{item.name}</b><small>{item.detail}</small></div><strong className={item.status==="PASS"?"pass":item.status==="FAIL"?"fail":"skip"}>{item.status}</strong></div>)}</div></div><div className="ai-check-foot"><span>{checksAt?"LAST RUN · "+checksAt:"NOT RUN IN THIS TAB"}</span><span>MOCK-ONLY · NO NETWORK · NO MODEL DOWNLOAD</span></div></section>
  <UnifiedModelGateway />
  <AICodingStudio />
  <OPCLAXCodeAgent />
  <footer className="ai-footer"><span>OPECLAX.AI AI ENGINE / PREVIEW ONLY</span><span>LOCAL RUNTIME + EXPLICIT REMOTE GATEWAY · PREVIEW ONLY</span></footer>
 </main>;
}
