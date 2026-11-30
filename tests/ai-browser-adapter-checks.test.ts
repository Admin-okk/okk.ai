import assert from "node:assert/strict";
import test from "node:test";
import { BrowserBuiltInAIProvider } from "../lib/ai/browser-builtins";
import { AI_TASKS, AI_TASK_DEFINITIONS, type AITask } from "../lib/ai/types";

const API_BY_TASK: Record<AITask, string> = {
  translate: "Translator",
  "detect-language": "LanguageDetector",
  summarize: "Summarizer",
  prompt: "LanguageModel",
  write: "Writer",
  rewrite: "Rewriter",
  proofread: "Proofreader"
};
const METHOD_BY_TASK: Record<AITask, string> = {
  translate: "translate",
  "detect-language": "detect",
  summarize: "summarize",
  prompt: "prompt",
  write: "write",
  rewrite: "rewrite",
  proofread: "proofread"
};

function createMockRuntime(): Record<string, unknown> {
  const runtime: Record<string, unknown> = {};
  for (const task of AI_TASKS) {
    const method = METHOD_BY_TASK[task];
    runtime[API_BY_TASK[task]] = {
      availability: async () => "available",
      create: async () => ({
        [method]: async (input: string) => ({ task, input, mock: true })
      })
    };
  }
  return runtime;
}

test("all seven browser adapters pass capability, session and execution contracts", async () => {
  const provider = new BrowserBuiltInAIProvider({ runtime: createMockRuntime() });
  try {
    for (const task of AI_TASKS) {
      const capability = await provider.getCapability(task);
      assert.equal(capability.status, "available", AI_TASK_DEFINITIONS[task].label);
      const result = await provider.execute({ task, input: "adapter-contract-check" });
      assert.deepEqual(result.output, { task, input: "adapter-contract-check", mock: true });
      assert.equal(result.providerId, provider.id);
    }
    assert.equal(provider.activeSessionCount, AI_TASKS.length);
  } finally {
    await provider.disposeSessions();
  }
  assert.equal(provider.activeSessionCount, 0);
});

test("missing browser API is classified as unsupported, not adapter failure", async () => {
  const provider = new BrowserBuiltInAIProvider({ runtime: {} });
  const capability = await provider.getCapability("prompt");
  assert.equal(capability.status, "unsupported");
  assert.equal(capability.supported, false);
  assert.match(capability.reason ?? "", /not exposed/i);
});

test("mock adapter checks do not require real model downloads", async () => {
  const provider = new BrowserBuiltInAIProvider({ runtime: createMockRuntime() });
  const capability = await provider.getCapability("summarize");
  assert.equal(capability.status, "available");
  assert.equal(provider.activeSessionCount, 0);
  await provider.disposeSessions();
});
