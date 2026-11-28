import assert from "node:assert/strict";
import test from "node:test";
import { buildCodeAgentPrompt, isSafeCodeAgentPath, isValidRepositorySlug } from "../lib/ai/code-agent";

test("accepts owner/repository slugs and trims surrounding whitespace", () => {
  assert.equal(isValidRepositorySlug(" zskbot/okk.ai "), true);
  assert.equal(isValidRepositorySlug("owner/repo_name-2"), true);
});

test("rejects malformed repository identifiers and URL input", () => {
  for (const value of ["", "owner", "/repo", "owner/", "https://github.com/owner/repo", "owner/repo/path", "owner repo/name"]) {
    assert.equal(isValidRepositorySlug(value), false, value);
  }
});

test("builds a bounded prompt with explicit repository scope", () => {
  const prompt = buildCodeAgentPrompt({
    repository: " zskbot/okk.ai ",
    branch: " feature/preview ",
    paths: " app/ai/page.tsx ",
    objective: "Review the AI page",
    workflow: "Repository analysis",
    source: "export default function Page() {}"
  });
  assert.match(prompt, /Repository: zskbot\/okk.ai/);
  assert.match(prompt, /Branch \/ ref: feature\/preview/);
  assert.match(prompt, /app\/ai\/page.tsx/);
  assert.ok(prompt.length <= 6000);
});

test("rejects context that exceeds the remote gateway prompt limit", () => {
  assert.throws(() => buildCodeAgentPrompt({
    repository: "owner/repo",
    objective: "analyze",
    workflow: "Repository analysis",
    source: "x".repeat(6100)
  }), /6,000-character prompt limit/);
});

test("allows ordinary source paths and rejects traversal or secret-bearing paths", () => {
  for (const path of ["app/page.tsx", "src/lib/engine.ts", "tests/engine.test.ts"]) {
    assert.equal(isSafeCodeAgentPath(path), true, path);
  }
  for (const path of ["../.env", "/etc/passwd", "src/../secrets.ts", ".env", ".env.production", "node_modules/pkg/index.js", ".git/config", "keys/id_rsa"]) {
    assert.equal(isSafeCodeAgentPath(path), false, path);
  }
});
