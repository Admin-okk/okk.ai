import { AIProviderError,type AIExecutionRequest,type AIExecutionResult,type AITask } from "./types";
import { AIProviderRegistry } from "./registry";

export type AIEnginePolicy = {
 preferredProviderId?:string;
 /** Only retryable AIProviderError failures can trigger fallback. Defaults to true. */
 fallback?:boolean;
 /** Downloadable models are opt-in; defaults to false. */
 allowDownload?:boolean;
};

export type AIEngineEvent =
 | { type:"provider-skipped"; providerId:string; task:AITask; reason:string }
 | { type:"fallback"; providerId:string; task:AITask; reason:string; elapsedMs?:number }
 | { type:"provider-error"; providerId:string; task:AITask; reason:string; elapsedMs:number }
 | { type:"provider-completed"; providerId:string; task:AITask; elapsedMs:number };

export class AIEngine {
 constructor(
  private readonly registry:AIProviderRegistry,
  private readonly onEvent?:(event:AIEngineEvent)=>void
 ) {}

 private emit(event:AIEngineEvent):void {
  try { this.onEvent?.(event); }
  catch { /* Observability callbacks must not interrupt provider execution. */ }
 }

 async capabilities(task:AITask,options?:Record<string,unknown>) {
  return Promise.all(this.registry.providersFor(task).map(p=>p.getCapability(task,options)));
 }

 async execute(request:AIExecutionRequest,policy:AIEnginePolicy={},signal?:AbortSignal):Promise<AIExecutionResult> {
  if(signal?.aborted) throw new AIProviderError("The AI operation was cancelled.",{code:"ABORTED",providerId:"engine",task:request.task});
  const providers=this.registry.providersFor(request.task);
  const preferred=policy.preferredProviderId?providers.find(p=>p.id===policy.preferredProviderId):undefined;
  if(policy.preferredProviderId&&!preferred) throw new AIProviderError(`Preferred provider "${policy.preferredProviderId}" does not support "${request.task}".`,{code:"PREFERRED_PROVIDER_UNAVAILABLE",providerId:policy.preferredProviderId,task:request.task});
  const candidates=preferred?[preferred,...(policy.fallback===false?[]:providers.filter(p=>p.id!==preferred.id))]:providers;
  let lastError:unknown;
  let fallbackReason:string|undefined;

  for(let index=0;index<candidates.length;index++) {
   const provider=candidates[index];
   if(index>0) {
    this.emit({type:"fallback",providerId:provider.id,task:request.task,reason:fallbackReason??"The previous provider was not ready."});
   }
   if(signal?.aborted) throw new AIProviderError("The AI operation was cancelled.",{code:"ABORTED",providerId:provider.id,task:request.task});

   let capability;
   try {
    capability=await provider.getCapability(request.task,request.options);
   } catch(error) {
    lastError=error;
    fallbackReason=error instanceof Error?error.message:"Provider capability check failed.";
    this.emit({type:"provider-error",providerId:provider.id,task:request.task,reason:fallbackReason,elapsedMs:0});
    if(policy.fallback===false) throw error;
    continue;
   }

   const ready=capability.status==="available"||(policy.allowDownload===true&&capability.status==="downloadable");
   if(!ready) {
    fallbackReason=capability.reason??`Provider "${provider.id}" is not ready.`;
    lastError=new AIProviderError(fallbackReason,{code:"PROVIDER_NOT_READY",providerId:provider.id,task:request.task,retryable:true});
    this.emit({type:"provider-skipped",providerId:provider.id,task:request.task,reason:fallbackReason});
    continue;
   }

   const startedAt=Date.now();
   try {
    const result=await provider.execute(request,signal);
    this.emit({type:"provider-completed",providerId:provider.id,task:request.task,elapsedMs:Date.now()-startedAt});
    return result;
   } catch(error) {
    lastError=error;
    fallbackReason=error instanceof Error?error.message:"Provider execution failed.";
    this.emit({type:"provider-error",providerId:provider.id,task:request.task,reason:fallbackReason,elapsedMs:Date.now()-startedAt});
    const eligible=error instanceof AIProviderError&&error.retryable&&![ "ABORTED","EMPTY_INPUT","INPUT_TOO_LARGE" ].includes(error.code);
    if(policy.fallback===false||!eligible) throw error;
   }
  }

  if(lastError instanceof AIProviderError) throw lastError;
  throw new AIProviderError("No provider is currently able to execute this task.",{code:"NO_PROVIDER_AVAILABLE",providerId:"engine",task:request.task});
 }
}
