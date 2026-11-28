"use client";
import Link from "next/link";
import { useState } from "react";

export default function Playground() {
  const [key,setKey]=useState("");const [result,setResult]=useState("");const [busy,setBusy]=useState(false);
  async function send(){setBusy(true);setResult("");try{const r=await fetch("/api/v1/echo",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({message:"Hello from OKK Playground",sentAt:new Date().toISOString()})});const body=await r.json();setResult(JSON.stringify({status:r.status,body},null,2));}catch{setResult("Request failed. Check the local application runtime.");}finally{setBusy(false);}}
  return <main className="shell"><header className="topbar"><Link className="wordmark" href="/">OKK<span> / PLAYGROUND</span></Link><nav><Link href="/docs">Docs</Link><Link href="/dashboard">Dashboard</Link></nav></header><section className="page-head"><div className="eyebrow">SANDBOX / API EXPLORER</div><h1>Test an API call.</h1><p>This playground calls only the same-origin OKK echo endpoint. Use a newly created sandbox API key.</p></section><section className="panel"><label>Bearer API key<input type="password" autoComplete="off" value={key} onChange={e=>setKey(e.target.value)} placeholder="okk_live_…"/></label><button className="button primary" disabled={!key||busy} onClick={send}>{busy?"Sending…":"Send POST /api/v1/echo"}</button>{result&&<pre className="result">{result}</pre>}</section></main>;
}