export const AI_TASKS = ["translate","detect-language","summarize","prompt","write","rewrite","proofread"] as const;
export type AITask = (typeof AI_TASKS)[number];
export type AIStability = "stable" | "experimental";
export type AICapabilityStatus = "available" | "downloadable" | "downloading" | "unavailable" | "unsupported" | "unknown";
export type AITaskDefinition = { id: AITask; label: string; stability: AIStability; description: string };
export const AI_TASK_DEFINITIONS: Record<AITask, AITaskDefinition> = {
  translate:{id:"translate",label:"Translator",stability:"stable",description:"Translate text between supported languages."},
  "detect-language":{id:"detect-language",label:"Language Detector",stability:"stable",description:"Identify the likely language of text."},
  summarize:{id:"summarize",label:"Summarizer",stability:"stable",description:"Create a concise summary of supplied text."},
  prompt:{id:"prompt",label:"Prompt",stability:"stable",description:"Run a general-purpose language-model prompt."},
  write:{id:"write",label:"Writer",stability:"experimental",description:"Generate a draft from an instruction."},
  rewrite:{id:"rewrite",label:"Rewriter",stability:"experimental",description:"Rewrite text while following an instruction."},
  proofread:{id:"proofread",label:"Proofreader",stability:"experimental",description:"Review text and suggest language corrections."}
};
export type AICapability = { providerId:string; task:AITask; status:AICapabilityStatus; stability:AIStability; supported:boolean; reason?:string };
export type AIExecutionRequest = { task:AITask; input:string; options?:Record<string,unknown> };
export type AIExecutionResult = { providerId:string; task:AITask; output:unknown; model?:string; metadata?:Record<string,unknown> };
export interface AIProvider {
 readonly id:string; readonly name:string; readonly tasks:readonly AITask[];
 getCapability(task:AITask,options?:Record<string,unknown>):Promise<AICapability>;
 execute(request:AIExecutionRequest,signal?:AbortSignal):Promise<AIExecutionResult>;
}
export class AIProviderError extends Error {
 readonly code:string; readonly providerId:string; readonly task?:AITask; readonly retryable:boolean;
 constructor(message:string,details:{code:string;providerId:string;task?:AITask;retryable?:boolean}) {
  super(message); this.name="AIProviderError"; this.code=details.code; this.providerId=details.providerId;
  this.task=details.task; this.retryable=details.retryable??false;
 }
}
