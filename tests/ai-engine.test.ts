import assert from "node:assert/strict";
import test from "node:test";
import { AIEngine } from "../lib/ai/engine";
import { AIProviderRegistry } from "../lib/ai/registry";
import { AIProviderError,AI_TASKS,type AICapability,type AIExecutionRequest,type AIExecutionResult,type AIProvider } from "../lib/ai/types";
function fake(id:string,run:(r:AIExecutionRequest)=>Promise<AIExecutionResult>,status:AICapability["status"]="available"):AIProvider {
 return {id,name:id,tasks:AI_TASKS,async getCapability(task){return {providerId:id,task,status,stability:"stable",supported:status==="available"};},execute:run};
}
test("engine skips unavailable providers",async()=>{
 const r=new AIProviderRegistry().register(fake("off",async()=>({providerId:"off",task:"prompt",output:"bad"}),"unsupported")).register(fake("on",async q=>({providerId:"on",task:q.task,output:"ok"})));
 assert.equal((await new AIEngine(r).execute({task:"prompt",input:"x"})).providerId,"on");
});
test("engine falls back only for retryable errors",async()=>{
 const r=new AIProviderRegistry().register(fake("primary",async()=>{throw new AIProviderError("temporary",{code:"TEMP",providerId:"primary",retryable:true});})).register(fake("backup",async q=>({providerId:"backup",task:q.task,output:q.input})));
 assert.equal((await new AIEngine(r).execute({task:"summarize",input:"text"})).providerId,"backup");
});
test("engine stops on non-retryable errors",async()=>{
 let called=false;
 const r=new AIProviderRegistry().register(fake("primary",async()=>{throw new AIProviderError("bad input",{code:"INVALID",providerId:"primary"});})).register(fake("backup",async q=>{called=true;return {providerId:"backup",task:q.task,output:q.input};}));
 await assert.rejects(()=>new AIEngine(r).execute({task:"prompt",input:"x"}),{code:"INVALID"}); assert.equal(called,false);
});
test("downloadable models require explicit opt-in",async()=>{
 const r=new AIProviderRegistry().register(fake("local",async q=>({providerId:"local",task:q.task,output:"ready"}),"downloadable"));
 await assert.rejects(()=>new AIEngine(r).execute({task:"prompt",input:"x"}),{code:"PROVIDER_NOT_READY"});
 assert.equal((await new AIEngine(r).execute({task:"prompt",input:"x"},{allowDownload:true})).output,"ready");
});
test("preferred provider and fallback=false are respected",async()=>{
 const r=new AIProviderRegistry().register(fake("a",async()=>{throw new AIProviderError("temporary",{code:"TEMP",providerId:"a",retryable:true});})).register(fake("b",async q=>({providerId:"b",task:q.task,output:q.input})));
 await assert.rejects(()=>new AIEngine(r).execute({task:"prompt",input:"x"},{preferredProviderId:"a",fallback:false}),{code:"TEMP"});
 assert.equal((await new AIEngine(r).execute({task:"prompt",input:"x"},{preferredProviderId:"b"})).providerId,"b");
});
test("aborted operation is rejected",async()=>{const c=new AbortController();c.abort();await assert.rejects(()=>new AIEngine(new AIProviderRegistry()).execute({task:"prompt",input:"x"},{},c.signal),{code:"ABORTED"});});

test("engine emits a reasoned fallback trace when a backup provider succeeds",async()=>{
 const events:Array<{type:string;providerId:string;reason?:string}>=[];
 const registry=new AIProviderRegistry()
  .register(fake("primary",async()=>{throw new AIProviderError("temporary browser failure",{code:"TEMP",providerId:"primary",retryable:true});}))
  .register(fake("backup",async q=>({providerId:"backup",task:q.task,output:q.input})));
 const result=await new AIEngine(registry,event=>events.push(event)).execute({task:"translate",input:"hello"});
 assert.equal(result.providerId,"backup");
 assert.equal(events.some(event=>event.type==="provider-error"&&event.providerId==="primary"),true);
 assert.equal(events.some(event=>event.type==="fallback"&&event.providerId==="backup"&&event.reason?.includes("temporary browser failure")),true);
});

test("fallback=false stops when the preferred provider is not ready",async()=>{
 let backupCalled=false;
 const registry=new AIProviderRegistry()
  .register(fake("not-ready",async q=>({providerId:"not-ready",task:q.task,output:q.input}),"downloadable"))
  .register(fake("backup",async q=>{backupCalled=true;return {providerId:"backup",task:q.task,output:q.input};}));
 await assert.rejects(()=>new AIEngine(registry).execute({task:"prompt",input:"x"},{fallback:false}),{code:"PROVIDER_NOT_READY"});
 assert.equal(backupCalled,false);
});
