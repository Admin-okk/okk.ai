import test from "node:test";
import assert from "node:assert/strict";
import { generateApiKey, hashApiKey } from "../lib/security";

test("generated API keys have the expected prefix and high-entropy payload", () => {
  process.env.API_KEY_PEPPER = "test-only-pepper-with-more-than-32-bytes-long";
  const first = generateApiKey();
  const second = generateApiKey();
  assert.match(first.raw, /^okk_live_[A-Za-z0-9_-]{40,}$/);
  assert.equal(first.prefix, first.raw.slice(0, 17));
  assert.notEqual(first.raw, second.raw);
});

test("API key fingerprints are deterministic and one-way HMAC values", () => {
  process.env.API_KEY_PEPPER = "test-only-pepper-with-more-than-32-bytes-long";
  const raw = generateApiKey().raw;
  const digest = hashApiKey(raw);
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.equal(hashApiKey(raw), digest);
  assert.notEqual(digest, raw);
});