import assert from "node:assert/strict";
import test from "node:test";
import { BrowserBuiltInAIProvider } from "../lib/ai/browser-builtins";
import { AI_TASKS, type AITask } from "../lib/ai/types";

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

function createFakeRuntime() {
  const calls: Array<{ task: AITask; input: string; options?: Record<string, unknown> }> = [];
  const runtime: Record<string, unknown> = {};

  for (const task of AI_TASKS) {
    const method = METHOD_BY_TASK[task];
    runtime[API_BY_TASK[task]] = {
      availability: async () => "available",
      create: async () => ({
        [method]: async (input: string, options?: Record<string, unknown>) => {
          calls.push({ task, input, options });
          return { task, input, options };
        }
      })
    };
  }

  return { runtime, calls };
}

test("browser adapter exposes and executes every task through its matching fake API", async () => {
  const { runtime, calls } = createFakeRuntime();
  const provider = new BrowserBuiltInAIProvider({ runtime });

  for (const task of AI_TASKS) {
    const capability = await provider.getCapability(task);
    assert.equal(capability.status, "available", task);
    assert.equal(capability.providerId, "chrome-built-in", task);

    const result = await provider.execute({
      task,
      input: `fixture for ${task}`,
      options: { fixture: true }
    });

    assert.equal(result.providerId, "chrome-built-in", task);
    assert.equal(result.task, task);
    assert.deepEqual(result.output, {
      task,
      input: `fixture for ${task}`,
      options: task === "detect-language" ? undefined : { fixture: true }
    });
  }

  assert.equal(calls.length, AI_TASKS.length);
  assert.deepEqual(calls.map((call) => call.task), [...AI_TASKS]);
  await provider.disposeSessions();
});

test("browser adapter reports unsupported APIs without attempting model creation", async () => {
  const provider = new BrowserBuiltInAIProvider({ runtime: {} });
  const capability = await provider.getCapability("summarize");

  assert.equal(capability.status, "unsupported");
  assert.equal(capability.supported, false);
  assert.match(capability.reason ?? "", /Summarizer/);
  await assert.rejects(
    () => provider.execute({ task: "summarize", input: "fixture" }),
    { code: "API_UNSUPPORTED" }
  );
});

test("browser adapter forwards translation language options to availability and execution", async () => {
  let availabilityOptions: Record<string, unknown> | undefined;
  let executionOptions: Record<string, unknown> | undefined;
  const runtime: Record<string, unknown> = {
    Translator: {
      availability: async (options?: Record<string, unknown>) => {
        availabilityOptions = options;
        return "available";
      },
      create: async (options?: Record<string, unknown>) => {
        executionOptions = options;
        return { translate: async (input: string) => input };
      }
    }
  };
  const provider = new BrowserBuiltInAIProvider({ runtime });
  const options = { sourceLanguage: "en", targetLanguage: "es" };

  await provider.getCapability("translate", options);
  await provider.execute({ task: "translate", input: "hello", options });

  assert.deepEqual(availabilityOptions, options);
  assert.deepEqual(executionOptions, options);
  await provider.disposeSessions();
});

test("browser adapter rejects empty and oversized inputs before calling the fake API", async () => {
  const { runtime, calls } = createFakeRuntime();
  const provider = new BrowserBuiltInAIProvider({ runtime });

  await assert.rejects(
    () => provider.execute({ task: "prompt", input: "   " }),
    { code: "EMPTY_INPUT" }
  );
  await assert.rejects(
    () => provider.execute({ task: "prompt", input: "x".repeat(50_001) }),
    { code: "INPUT_TOO_LARGE" }
  );
  assert.equal(calls.length, 0);
});
