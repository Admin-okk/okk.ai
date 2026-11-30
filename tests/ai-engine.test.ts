import assert from "node:assert/strict";
import test from "node:test";
import { AIEngine,type AIEngineEvent } from "../lib/ai/engine";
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
test("capability check failures only fall back when explicitly retryable",async()=>{
 let backupCalled=false;
 const primary=fake("primary",async q=>({providerId:"primary",task:q.task,output:q.input}));
 primary.getCapability=async()=>{throw new Error("configuration is invalid");};
 const backup=fake("backup",async q=>{backupCalled=true;return {providerId:"backup",task:q.task,output:q.input};});
 await assert.rejects(()=>new AIEngine(new AIProviderRegistry().register(primary).register(backup)).execute({task:"prompt",input:"x"}),/configuration is invalid/);
 assert.equal(backupCalled,false);
});
test("retryable capability check failures may use a fallback provider",async()=>{
 const primary=fake("primary",async q=>({providerId:"primary",task:q.task,output:q.input}));
 primary.getCapability=async()=>{throw new AIProviderError("temporary capability outage",{code:"CAPABILITY_TEMPORARY",providerId:"primary",retryable:true});};
 const backup=fake("backup",async q=>({providerId:"backup",task:q.task,output:q.input}));
 assert.equal((await new AIEngine(new AIProviderRegistry().register(primary).register(backup)).execute({task:"prompt",input:"x"})).providerId,"backup");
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
test("engine emits skipped, fallback and completion events",async()=>{
 const events:AIEngineEvent[]=[];
 const r=new AIProviderRegistry().register(fake("off",async()=>({providerId:"off",task:"prompt",output:"unused"}),"unsupported")).register(fake("backup",async q=>({providerId:"backup",task:q.task,output:q.input})));
 const result=await new AIEngine(r,event=>events.push(event)).execute({task:"prompt",input:"x"});
 assert.equal(result.providerId,"backup");
 assert.deepEqual(events.map(event=>event.type),["provider-skipped","fallback","provider-completed"]);
 assert.equal(events[1].providerId,"backup");
});
