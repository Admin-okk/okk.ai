import assert from "node:assert/strict";
import test from "node:test";
import { BrowserBuiltInAIProvider } from "../lib/ai/browser-builtins";
import type { AITask } from "../lib/ai/types";
const apis:Array<{task:AITask;api:string;method:string}>=[
 {task:"translate",api:"Translator",method:"translate"},
 {task:"detect-language",api:"LanguageDetector",method:"detect"},
 {task:"summarize",api:"Summarizer",method:"summarize"},
 {task:"prompt",api:"LanguageModel",method:"prompt"},
 {task:"write",api:"Writer",method:"write"},
 {task:"rewrite",api:"Rewriter",method:"rewrite"},
 {task:"proofread",api:"Proofreader",method:"proofread"}
];
for(const item of apis) test(`mock adapter: ${item.api}`,async()=>{
 let input="";let options:Record<string,unknown>|undefined;let creates=0;
 const runtime={
  [item.api]:{availability:async()=>"available",create:async()=>{
   creates++;return {[item.method]:async(text:string,opts?:Record<string,unknown>)=>{input=text;options=opts;return `mock:${item.task}`;},destroy:async()=>undefined};
  }}
 };
 const provider=new BrowserBuiltInAIProvider({runtime});
 assert.equal((await provider.getCapability(item.task)).status,"available");
 const result=await provider.execute({task:item.task,input:" sample ",options:{language:"en"}});
 assert.equal(result.output,`mock:${item.task}`);assert.equal(input,"sample");assert.equal(creates,1);
 if(item.task!=="detect-language") assert.deepEqual(options,{language:"en"});
 await provider.disposeSessions();
});
test("missing browser API is unsupported",async()=>{
 const p=new BrowserBuiltInAIProvider({runtime:{}});
 assert.equal((await p.getCapability("translate")).status,"unsupported");
 await assert.rejects(()=>p.execute({task:"translate",input:"hello"}),{code:"API_UNSUPPORTED"});
});
test("empty and oversized input are rejected before model creation",async()=>{
 let creates=0;const p=new BrowserBuiltInAIProvider({runtime:{Translator:{availability:async()=>"available",create:async()=>{creates++;return {translate:async()=>"ok"};}}}});
 await assert.rejects(()=>p.execute({task:"translate",input:"  "}),{code:"EMPTY_INPUT"});
 await assert.rejects(()=>p.execute({task:"translate",input:"x".repeat(50001)}),{code:"INPUT_TOO_LARGE"});assert.equal(creates,0);
});
test("downloadable capability is surfaced without creating a model",async()=>{
 const p=new BrowserBuiltInAIProvider({runtime:{Translator:{availability:async()=>"downloadable",create:async()=>({translate:async()=>"ok"})}}});
 assert.equal((await p.getCapability("translate")).status,"downloadable");
});
