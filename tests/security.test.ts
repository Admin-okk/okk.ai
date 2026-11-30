import test from "node:test";
import assert from "node:assert/strict";
import { generateApiKey, hashApiKey, hasApiKeyScope, isValidApiKeyScopes } from "../lib/keys";

test("generated API keys have the expected prefix and high-entropy payload", () => {
  process.env.API_KEY_PEPPER = "test-only-pepper-with-more-than-32-bytes-long";
  const first = generateApiKey();
  const second = generateApiKey();
  assert.match(first.raw, /^okk_live_[A-Za-z0-9_-]{40,}$/);
  assert.equal(first.prefix, first.raw.slice(0, 17));
  assert.notEqual(first.raw, second.raw);
});

test("API key fingerprints are deterministic HMAC values", () => {
  process.env.API_KEY_PEPPER = "test-only-pepper-with-more-than-32-bytes-long";
  const raw = generateApiKey().raw;
  const digest = hashApiKey(raw);
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.equal(hashApiKey(raw), digest);
  assert.notEqual(digest, raw);
});

test("API key scopes enforce least privilege and reject duplicates or unknown values", () => {
  assert.equal(isValidApiKeyScopes(["echo:write"]), true);
  assert.equal(isValidApiKeyScopes(["ai:execute", "echo:write"]), true);
  assert.equal(isValidApiKeyScopes([]), false);
  assert.equal(isValidApiKeyScopes(["echo:write", "echo:write"]), false);
  assert.equal(isValidApiKeyScopes(["docs:read"]), false);
  assert.equal(isValidApiKeyScopes(["admin:*"]), false);
  assert.equal(isValidApiKeyScopes("echo:write"), false);
});


test("API key scope checks require the exact capability", () => {
  assert.equal(hasApiKeyScope(["echo:write", "ai:execute"], "ai:execute"), true);
  assert.equal(hasApiKeyScope(["echo:write"], "ai:execute"), false);
  assert.equal(hasApiKeyScope([], "ai:execute"), false);
  assert.equal(hasApiKeyScope("ai:execute", "ai:execute"), false);
  assert.equal(hasApiKeyScope(null, "ai:execute"), false);
});
