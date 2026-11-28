import assert from "node:assert/strict";
import test from "node:test";
import { AIProviderRegistry } from "../lib/ai/registry";
import { AI_TASKS, type AICapability, type AIExecutionRequest, type AIExecutionResult, type AIProvider, type AITask } from "../lib/ai/types";

function provider(id: string, supportedTasks: readonly AITask[] = AI_TASKS): AIProvider {
  return {
    id,
    name: id,
    tasks: supportedTasks,
    async getCapability(task): Promise<AICapability> {
      return {
        providerId: id,
        task,
        status: "available",
        stability: "stable",
        supported: true
      };
    },
    async execute(request: AIExecutionRequest): Promise<AIExecutionResult> {
      return { providerId: id, task: request.task, output: request.input };
    }
  };
}

test("registry registers and resolves a provider by task", async () => {
  const registry = new AIProviderRegistry().register(provider("test-provider"));
  assert.equal((await registry.resolve("translate")).id, "test-provider");
  assert.deepEqual(registry.providersFor("summarize").map((item) => item.id), ["test-provider"]);
});

test("registry rejects duplicate provider identifiers", () => {
  const registry = new AIProviderRegistry().register(provider("duplicate"));
  assert.throws(() => registry.register(provider("duplicate")), /already registered/);
});

test("registry does not resolve a provider for an unsupported task", async () => {
  const registry = new AIProviderRegistry().register(provider("translator-only", ["translate"]));
  await assert.rejects(() => registry.resolve("summarize"), { code: "NO_PROVIDER_AVAILABLE" });
});

test("registry unregisters providers", () => {
  const registry = new AIProviderRegistry().register(provider("temporary"));
  assert.equal(registry.unregister("temporary"), true);
  assert.equal(registry.unregister("temporary"), false);
  assert.equal(registry.list().length, 0);
});
