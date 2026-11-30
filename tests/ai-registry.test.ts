import assert from "node:assert/strict";
import test from "node:test";
import { AIProviderRegistry } from "../lib/ai/registry";
import { AIProviderError, AI_TASKS, type AIProvider } from "../lib/ai/types";

function provider(id: string, status: "available" | "downloadable" | "unknown"): AIProvider {
  return {
    id,
    name: id,
    tasks: AI_TASKS,
    async getCapability(task) {
      return { providerId: id, task, status, stability: "stable", supported: status === "available" };
    },
    async execute(request) {
      return { providerId: id, task: request.task, output: request.input };
    }
  };
}

test("registry resolves only providers with confirmed availability", async () => {
  const registry = new AIProviderRegistry()
    .register(provider("unknown", "unknown"))
    .register(provider("download", "downloadable"))
    .register(provider("ready", "available"));

  assert.equal((await registry.resolve("prompt")).id, "ready");
});

test("registry does not treat unknown capability as readiness", async () => {
  const registry = new AIProviderRegistry().register(provider("unknown", "unknown"));
  await assert.rejects(registry.resolve("prompt"), (error: unknown) => {
    assert.ok(error instanceof AIProviderError);
    assert.equal(error.code, "NO_PROVIDER_AVAILABLE");
    return true;
  });
});

test("preferred unavailable provider is not silently replaced", async () => {
  const registry = new AIProviderRegistry()
    .register(provider("preferred", "unknown"))
    .register(provider("backup", "available"));

  await assert.rejects(registry.resolve("prompt", "preferred"), { code: "NO_PROVIDER_AVAILABLE" });
});
