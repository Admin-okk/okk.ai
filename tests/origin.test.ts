import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin } from "../lib/origin";

test("same-origin requests accept the active Preview host even when APP_ORIGIN is stale", () => {
  assert.equal(
    isAllowedOrigin(
      "https://preview-branch.example.workers.dev/api/auth/login",
      "https://preview-branch.example.workers.dev",
      "https://old-preview.example.workers.dev"
    ),
    true
  );
});

test("same-origin requests retain the configured canonical origin", () => {
  assert.equal(
    isAllowedOrigin(
      "https://preview-branch.example.workers.dev/api/auth/login",
      "https://app.example.com",
      "https://app.example.com/"
    ),
    true
  );
});

test("cross-origin requests are rejected", () => {
  assert.equal(
    isAllowedOrigin(
      "https://preview-branch.example.workers.dev/api/auth/login",
      "https://attacker.example",
      "https://app.example.com"
    ),
    false
  );
});

test("malformed configured origins do not block the active same-origin host", () => {
  assert.equal(
    isAllowedOrigin(
      "https://preview-branch.example.workers.dev/api/auth/login",
      "https://preview-branch.example.workers.dev",
      "not a URL"
    ),
    true
  );
});

test("requests without an Origin header remain supported for non-browser clients", () => {
  assert.equal(isAllowedOrigin("https://app.example.com/api/health", null), true);
});

test("malformed request URLs fail closed when an Origin header is present", () => {
  assert.equal(isAllowedOrigin("not a URL", "https://app.example.com"), false);
});
