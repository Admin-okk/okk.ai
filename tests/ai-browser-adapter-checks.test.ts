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


test("unknown and unavailable capability states never become ready", async () => {
  const unknown = new BrowserBuiltInAIProvider({
    runtime: { Translator: { availability: async () => "experimental" } }
  });
  const unknownCapability = await unknown.getCapability("translate");
  assert.equal(unknownCapability.status, "unknown");
  assert.equal(unknownCapability.supported, true);

  const unavailable = new BrowserBuiltInAIProvider({
    runtime: { Translator: { availability: async () => "unavailable" } }
  });
  const unavailableCapability = await unavailable.getCapability("translate");
  assert.equal(unavailableCapability.status, "unavailable");
  assert.equal(unavailableCapability.supported, false);
});

test("availability exceptions are contained and reported as unknown", async () => {
  const provider = new BrowserBuiltInAIProvider({
    runtime: {
      Translator: {
        availability: async () => { throw new Error("browser internals"); }
      }
    }
  });
  const capability = await provider.getCapability("translate");
  assert.equal(capability.status, "unknown");
  assert.match(capability.reason ?? "", /could not determine/i);
});

test("missing session methods fail with a stable adapter error", async () => {
  const provider = new BrowserBuiltInAIProvider({
    runtime: {
      Translator: {
        availability: async () => "available",
        create: async () => ({})
      }
    }
  });
  await assert.rejects(
    () => provider.execute({ task: "translate", input: "hello" }),
    { code: "METHOD_UNAVAILABLE", providerId: "chrome-built-in" }
  );
  await provider.disposeSessions();
});

test("concurrent calls reuse one browser session for identical task options", async () => {
  let creates = 0;
  let calls = 0;
  const provider = new BrowserBuiltInAIProvider({
    runtime: {
      Translator: {
        availability: async () => "available",
        create: async () => {
          creates += 1;
          await Promise.resolve();
          return {
            translate: async (input: string) => {
              calls += 1;
              return input.toUpperCase();
            }
          };
        }
      }
    }
  });

  const [first, second] = await Promise.all([
    provider.execute({ task: "translate", input: "one", options: { targetLanguage: "fr" } }),
    provider.execute({ task: "translate", input: "two", options: { targetLanguage: "fr" } })
  ]);

  assert.equal(creates, 1);
  assert.equal(calls, 2);
  assert.equal(first.output, "ONE");
  assert.equal(second.output, "TWO");
  assert.equal(provider.activeSessionCount, 1);
  await provider.disposeSessions();
  assert.equal(provider.activeSessionCount, 0);
});

test("an already-aborted request never creates a browser model session", async () => {
  let creates = 0;
  const provider = new BrowserBuiltInAIProvider({
    runtime: {
      Translator: {
        availability: async () => "available",
        create: async () => {
          creates += 1;
          return { translate: async (input: string) => input };
        }
      }
    }
  });
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    () => provider.execute({ task: "translate", input: "hello" }, controller.signal),
    { code: "ABORTED" }
  );
  assert.equal(creates, 0);
});
