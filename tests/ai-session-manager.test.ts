import assert from "node:assert/strict";
import test from "node:test";
import { AISessionManager } from "../lib/ai/session-manager";

test("concurrent requests for one key share a single session factory", async () => {
  const manager = new AISessionManager();
  let factoryCalls = 0;
  const factory = async () => {
    factoryCalls += 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { close: async () => undefined };
  };

  const [first, second, third] = await Promise.all([
    manager.getOrCreate("translate", factory),
    manager.getOrCreate("translate", factory),
    manager.getOrCreate("translate", factory)
  ]);

  assert.equal(factoryCalls, 1);
  assert.equal(first, second);
  assert.equal(second, third);
  assert.equal(manager.size, 1);
  await manager.disposeAll();
  assert.equal(manager.size, 0);
});

test("failed session creation is not cached and can be retried", async () => {
  const manager = new AISessionManager();
  let calls = 0;
  await assert.rejects(manager.getOrCreate("prompt", async () => {
    calls += 1;
    throw new Error("model unavailable");
  }), /model unavailable/);

  const session = await manager.getOrCreate("prompt", async () => {
    calls += 1;
    return { destroy: async () => undefined };
  });
  assert.ok(session);
  assert.equal(calls, 2);
  assert.equal(manager.size, 1);
  await manager.disposeAll();
});

test("dispose waits for a pending factory before releasing the session", async () => {
  const manager = new AISessionManager();
  let closed = false;
  const pending = manager.getOrCreate("rewrite", async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { close: async () => { closed = true; } };
  });
  await manager.dispose("rewrite");
  await pending;
  assert.equal(closed, true);
  assert.equal(manager.size, 0);
});
