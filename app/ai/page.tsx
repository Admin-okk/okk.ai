"use client";

import { useCallback,useEffect,useMemo,useState,type FormEvent } from "react";
import { AIEngine,AIProviderRegistry,BrowserBuiltInAIProvider,AI_TASK_DEFINITIONS,type AIEngineEvent,type AICapability,type AITask } from "@/lib/ai";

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
  <header className="ai-page-head"><div className="eyebrow">OKK / INTELLIGENCE RUNTIME / PREVIEW</div><div className="ai-head-grid"><div><h1>AI Control Center<span>.</span></h1><p>Inspect local providers, run browser-native AI tasks and trace controlled execution without sending prompts to a remote service.</p></div><div className="ai-runtime-state"><i className={readyCount>0?"is-ready":""}/><span>{providerState}</span><small>LOCAL RUNTIME</small></div></div><div className="ai-head-meta"><span>AI CORE / 0.1</span><span>ON-DEVICE FIRST</span><span>NO REMOTE PROVIDERS REGISTERED</span></div></header>

  <section className="ai-section" id="provider-registry"><div className="ai-section-title"><div><span>01 / PROVIDER REGISTRY</span><h2>Provider availability</h2></div><button type="button" onClick={()=>provider&&void refresh(provider)} disabled={!provider||refreshing}>{refreshing?"SCANNING…":"↻ REFRESH"}</button></div><div className="ai-provider-card"><div className="ai-provider-top"><div><b>Chrome Built-in AI</b><small>chrome-built-in · Browser runtime</small></div><span className={readyCount>0?"ai-pill good":"ai-pill"}>{providerState}</span></div><p>Native browser APIs. Capability is checked independently for each task on this device.</p><div className="ai-task-capabilities">{TASKS.map(task=>{const capability=capabilities[task];const status=capability?.status??"unknown";return <div className="ai-capability" key={task}><span>{AI_TASK_DEFINITIONS[task].label}</span><b className={status==="available"?"good":status==="downloadable"?"warn":""}>{STATUS_LABEL[status]??status}</b><small>{capability?.reason??(capability?"Capability check passed.":"Waiting for browser check.")}</small></div>;})}</div></div></section>

  <section className="ai-section" id="model-runtime"><div className="ai-section-title"><div><span>02 / MODEL RUNTIME</span><h2>Sessions & model state</h2></div><span className="ai-section-note">LIVE IN THIS TAB</span></div><div className="ai-metric-grid"><div><small>AVAILABLE TASKS</small><strong>{readyCount}<i> / 5</i></strong></div><div><small>DOWNLOAD REQUIRED</small><strong>{downloadCount}<i> / 5</i></strong></div><div><small>ACTIVE SESSIONS</small><strong>{provider?.activeSessionCount??0}</strong></div><div><small>UNAVAILABLE</small><strong>{unsupportedCount}<i> / 5</i></strong></div></div><div className="ai-runtime-foot"><span>MODEL DOWNLOADS ARE NEVER STARTED AUTOMATICALLY</span><span>{lastUpdated?"LAST CHECK "+lastUpdated:"WAITING FOR FIRST CHECK"}</span></div></section>

  <section className="ai-section" id="task-playground"><div className="ai-section-title"><div><span>03 / TASK PLAYGROUND</span><h2>Run a local task</h2></div><span className="ai-section-note">5 TASKS</span></div><div className="ai-playground"><nav className="ai-task-tabs" aria-label="AI tasks">{TASKS.map(task=><button type="button" key={task} className={selected===task?"active":""} onClick={()=>{setSelected(task);setOutput("");setError("");}}>{AI_TASK_DEFINITIONS[task].label}</button>)}</nav><form className="ai-task-form" onSubmit={runTask}><div className="ai-task-intro"><div><b>{AI_TASK_DEFINITIONS[selected].label}</b><span>{AI_TASK_DEFINITIONS[selected].stability.toUpperCase()}</span></div><p>{TASK_HINT[selected]}</p></div>
  {selected==="translate"&&<div className="ai-language-row"><label>FROM<input value={sourceLanguage} onChange={e=>setSourceLanguage(e.target.value)} placeholder="en"/></label><label>TO<input value={targetLanguage} onChange={e=>setTargetLanguage(e.target.value)} placeholder="en" required/></label></div>}
  {(selected==="rewrite"||selected==="prompt"||selected==="summarize")&&<label className="ai-field-label">{selected==="rewrite"?"REWRITE INSTRUCTION":selected==="prompt"?"SYSTEM INSTRUCTION (OPTIONAL)":"SUMMARY GUIDANCE (OPTIONAL)"}<input value={instruction} onChange={e=>setInstruction(e.target.value)} placeholder={selected==="rewrite"?"e.g. Make it concise and professional":selected==="prompt"?"Set optional context for the model":"e.g. Focus on key decisions"}/></label>}
  <label className="ai-field-label">INPUT<textarea value={input} onChange={e=>setInput(e.target.value)} rows={7} maxLength={50000} placeholder="Enter text to process on this device…" required/></label><div className="ai-form-foot"><label className="ai-opt-in"><input type="checkbox" checked={allowDownload} onChange={e=>setAllowDownload(e.target.checked)}/> Allow model download if this API reports downloadable</label><button className="ai-run-button" type="submit" disabled={busy||!selectedCapability||!["available","downloadable"].includes(selectedCapability.status)||(!allowDownload&&selectedCapability.status==="downloadable")}>{busy?"RUNNING…":"RUN TASK ↗"}</button></div></form>
  {(output||error)&&<div className={error?"ai-output error":"ai-output"}><div><span>{error?"EXECUTION ERROR":"MODEL OUTPUT"}</span>{elapsed!==null&&<small>{elapsed} ms</small>}</div><pre>{error||output}</pre></div>}</div></section>

  <section className="ai-section" id="fallback-monitor"><div className="ai-section-title"><div><span>04 / FALLBACK MONITOR</span><h2>Provider routing trace</h2></div><span className="ai-section-note">RETRYABLE ERRORS ONLY</span></div><div className="ai-fallback-grid"><div><small>PRIMARY PROVIDER</small><b>Chrome Built-in AI</b><span>Selected when the browser reports available.</span></div><div><small>FALLBACK PROVIDER</small><b>Not configured</b><span>No remote or secondary provider is registered in this Preview.</span></div><div><small>FALLBACK POLICY</small><b>Controlled</b><span>Only retryable provider errors may trigger a switch. Invalid input and cancellation stop immediately.</span></div></div><div className="ai-event-log"><div className="ai-event-head"><b>EXECUTION EVENTS</b><span>{events.length} RECENT</span></div>{events.length===0?<p>No fallback events. A provider switch is recorded only when an alternate provider is actually selected.</p>:events.map((event,index)=><div className="ai-event-row" key={event.type+"-"+event.providerId+"-"+index}><span>{eventLabel(event)}</span><b>{event.providerId}</b><small>{event.task}{event.elapsedMs!==undefined?" · "+event.elapsedMs+" ms":""}{event.reason?" · "+event.reason:""}</small></div>)}</div></section>

  <section className="ai-section" id="privacy-controls"><div className="ai-section-title"><div><span>05 / PRIVACY CONTROLS</span><h2>Local-first boundary</h2></div><span className="ai-pill good">REMOTE OFF</span></div><div className="ai-privacy-panel"><div><b><i/> On-device processing priority</b><p>Only the browser-native provider is registered. Input text is passed directly to that browser API and is not sent to OKK endpoints or third-party providers by this page.</p></div><ul><li>Remote providers: not registered</li><li>Automatic cloud fallback: disabled by configuration</li><li>Model download: requires explicit opt-in</li><li>Session disposal: performed when this page unmounts</li></ul></div></section>

  <section className="ai-section" id="diagnostics"><div className="ai-section-title"><div><span>06 / DIAGNOSTICS</span><h2>Browser & adapter checks</h2></div><button type="button" onClick={()=>provider&&void refresh(provider)} disabled={!provider||refreshing}>RUN DIAGNOSTICS ↻</button></div><div className="ai-diagnostics">{TASKS.map(task=>{const capability=capabilities[task];const status=capability?.status??"unknown";return <div key={task}><span>{AI_TASK_DEFINITIONS[task].label}</span><b className={status==="available"?"good":status==="downloadable"?"warn":""}>{STATUS_LABEL[status]??status}</b><small>{capability?.reason??"Awaiting browser API check"}</small></div>;})}</div><p className="ai-diagnostics-note">Execution duration is measured locally with the Performance API. Adapter errors are normalized by AIProviderError; diagnostic checks do not download models or transmit input.</p></section>
  <footer className="ai-footer"><span>OKK AI ENGINE / PREVIEW ONLY</span><span>LOCAL EXECUTION · EXPLICIT DOWNLOAD CONSENT · NO REMOTE FALLBACK</span></footer>
 </main>;
}
