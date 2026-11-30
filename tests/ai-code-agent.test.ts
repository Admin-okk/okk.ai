import assert from "node:assert/strict";
import test from "node:test";
import { buildCodeAgentPrompt, isSafeCodeAgentPath, isValidRepositorySlug } from "../lib/ai/code-agent";

test("accepts owner/repository slugs and trims surrounding whitespace", () => {
  assert.equal(isValidRepositorySlug(" zskbot/opeclax.ai "), true);
  assert.equal(isValidRepositorySlug("owner/repo_name-2"), true);
});

test("rejects malformed repository identifiers and URL input", () => {
  for (const value of ["", "owner", "/repo", "owner/", "https://github.com/owner/repo", "owner/repo/path", "owner repo/name"]) {
    assert.equal(isValidRepositorySlug(value), false, value);
  }
});

test("builds a bounded prompt with explicit repository scope", () => {
  const prompt = buildCodeAgentPrompt({
    repository: " zskbot/opeclax.ai ",
    branch: " feature/preview ",
    paths: " app/ai/page.tsx ",
    objective: "Review the AI page",
    workflow: "Repository analysis",
    source: "export default function Page() {}"
  });
  assert.ok(prompt.includes("Repository: zskbot/opeclax.ai"));
  assert.ok(prompt.includes("Branch / ref: feature/preview"));
  assert.ok(prompt.includes("app/ai/page.tsx"));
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

test("allows ordinary source paths", () => {
  for (const path of ["app/page.tsx", "src/lib/engine.ts", "tests/engine.test.ts"]) {
    assert.equal(isSafeCodeAgentPath(path), true, path);
  }
});

test("rejects traversal, malformed and secret-bearing paths at every depth", () => {
  for (const path of [
    "../.env", "/etc/passwd", "src/../secrets.ts", ".", "src/./file.ts",
    ".env", ".env.production", "src/.env.local", "src/node_modules/pkg/index.js",
    "vendor/.git/config", "cache/.next/server.js", "packages/dist/index.js",
    "apps/build/output.js", "keys/id_rsa", "nested/id_ed25519", "config/.npmrc",
    ".ssh/id_ed25519", ".aws/credentials", ".azure/profile", ".kube/config",
    ".docker/config.json", "certs/server.pem", "keys/signing.key",
    "certs/client.p12", "certs/client.pfx", "keys/deploy.ppk",
    "certs/truststore.jks", "certs/app.keystore", ".netrc", ".envrc",
    "config/credentials.json", "config/secrets.yaml",
    "infra/terraform.tfstate", "infra/terraform.tfstate.backup",
    "config/service-account.json", ".git-credentials",
    "config/.pypirc", "src//empty.ts", "src\\\\..\\\\secret.ts", "src/secret.ts\u0000"
  ]) {
    assert.equal(isSafeCodeAgentPath(path), false, path);
  }
});


test("filters repository tree entries to safe regular source files", async () => {
  const { filterCodeAgentTree } = await import("../lib/ai/code-agent");
  const result = filterCodeAgentTree([
    { path: "app/page.tsx", type: "blob", size: 1200 },
    { path: "src/node_modules/pkg/index.js", type: "blob", size: 300 },
    { path: ".env.production", type: "blob", size: 40 },
    { path: "docs", type: "tree", size: 0 },
    { path: "assets/huge.bin", type: "blob", size: 90_000 },
    { path: "lib/engine.ts", type: "blob" }
  ]);
  assert.deepEqual(result.files, [
    { path: "app/page.tsx", size: 1200 },
    { path: "lib/engine.ts", size: 0 }
  ]);
  assert.equal(result.truncated, false);
});

test("caps repository tree results and preserves GitHub truncation metadata", async () => {
  const { filterCodeAgentTree } = await import("../lib/ai/code-agent");
  const entries = Array.from({ length: 501 }, (_, index) => ({
    path: "src/file-" + index + ".ts",
    type: "blob",
    size: 100
  }));
  const result = filterCodeAgentTree(entries);
  assert.equal(result.files.length, 500);
  assert.equal(result.truncated, true);
  assert.equal(filterCodeAgentTree([], true).truncated, true);
});

test("does not report truncation when only filtered-out paths exceed the cap", async () => {
  const { filterCodeAgentTree } = await import("../lib/ai/code-agent");
  const entries = [
    { path: "src/index.ts", type: "blob", size: 100 },
    ...Array.from({ length: 520 }, (_, index) => ({
      path: "node_modules/pkg-" + index + "/index.js",
      type: "blob",
      size: 100
    }))
  ];
  const result = filterCodeAgentTree(entries);
  assert.deepEqual(result.files, [{ path: "src/index.ts", size: 100 }]);
  assert.equal(result.truncated, false);
});
