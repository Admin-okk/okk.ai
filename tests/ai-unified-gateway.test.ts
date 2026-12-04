import assert from "node:assert/strict";
import test from "node:test";
import { executeUnifiedAI, gatewayStatus, type GatewayEnv } from "../lib/ai/remote";

const env: GatewayEnv = { OPCLAX_AI_ENABLED: "true", OPENAI_API_KEY: "test-openai-key", ANTHROPIC_API_KEY: "test-claude-key" };

test("gateway status exposes readiness without exposing credentials", () => {
  const status = gatewayStatus(env);
  assert.equal(status.enabled, true);
  assert.equal(status.providers.find(item => item.id === "openai")?.configured, true);
  assert.equal(status.providers.find(item => item.id === "claude")?.configured, true);
  assert.equal(status.providers.find(item => item.id === "codex")?.configured, true);
  assert.equal(JSON.stringify(status).includes("test-openai-key"), false);
});

test("code auto-routing prefers Codex and returns its output", async () => {
  let requestedUrl = "";
  const fetcher: typeof fetch = async (input) => {
    requestedUrl = String(input);
    return new Response(JSON.stringify({ output_text: "mock code output" }), { status: 200 });
  };
  const result = await executeUnifiedAI({ provider: "auto", task: "code", prompt: "Write a function" }, { env, fetcher });
  assert.equal(result.provider, "codex");
  assert.equal(result.model, "gpt-5.3-codex");
  assert.equal(result.output, "mock code output");
  assert.equal(requestedUrl, "https://api.openai.com/v1/responses");
});

test("auto routing falls back from retryable OpenAI failure to Claude", async () => {
  const requested: string[] = [];
  const fetcher: typeof fetch = async (input) => {
    requested.push(String(input));
    if (String(input).includes("openai.com")) return new Response("busy", { status: 503 });
    return new Response(JSON.stringify({ content: [{ type: "text", text: "Claude fallback output" }] }), { status: 200 });
  };
  const result = await executeUnifiedAI({ provider: "auto", task: "chat", prompt: "Explain routing" }, { env, fetcher });
  assert.equal(result.provider, "claude");
  assert.equal(result.fallbackFrom, "openai");
  assert.equal(result.output, "Claude fallback output");
  assert.equal(requested.length, 2);
});

test("invalid provider credentials do not trigger silent fallback", async () => {
  const fetcher: typeof fetch = async () => new Response("unauthorized", { status: 401 });
  await assert.rejects(executeUnifiedAI({ provider: "auto", task: "chat", prompt: "Hello" }, { env, fetcher }), /openai request failed \(401\)/);
});

test("remote execution remains disabled unless explicitly enabled", async () => {
  await assert.rejects(executeUnifiedAI({ provider: "openai", task: "chat", prompt: "Hello" }, { env: { OPENAI_API_KEY: "test" }, fetcher: fetch }), /gateway is disabled/);
});


test("OPCLAX Fusion runs OpenAI, Claude and Codex together as one result", async () => {
  const called: string[] = [];
  const fetcher: typeof fetch = async (input) => {
    const url = String(input);
    called.push(url);
    if (url.includes("anthropic.com")) return new Response(JSON.stringify({ content: [{ type: "text", text: "claude panel" }] }), { status: 200 });
    return new Response(JSON.stringify({ output_text: url.includes("codex") ? "codex panel" : "openai panel" }), { status: 200 });
  };
  const result = await executeUnifiedAI({ provider: "fusion", task: "code", prompt: "Review this code" }, { env, fetcher });
  assert.equal(result.provider, "fusion");
  assert.match(result.output, /OPENAI/);
  assert.match(result.output, /CLAUDE/);
  assert.match(result.output, /CODEX/);
  assert.equal(called.length, 3);
});

test("OPCLAX Fusion refuses to run if any model profile is missing", async () => {
  await assert.rejects(
    executeUnifiedAI({ provider: "fusion", task: "chat", prompt: "Compare three views" }, { env: { OPCLAX_AI_ENABLED: "true", OPENAI_API_KEY: "test" }, fetcher: fetch }),
    /Fusion needs all three model profiles/
  );
});


test("remote provider requests receive a bounded timeout and return a safe timeout error", async () => {
  const fetcher: typeof fetch = async (_input, init) => await new Promise<Response>((_resolve, reject) => {
    const signal = init?.signal;
    assert.ok(signal);
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
  await assert.rejects(
    executeUnifiedAI({ provider: "openai", task: "chat", prompt: "Wait safely" }, { env, fetcher, timeoutMs: 5 }),
    /openai request timed out after 5ms/
  );
});
