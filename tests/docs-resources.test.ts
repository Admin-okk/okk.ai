import test from "node:test";
import assert from "node:assert/strict";
import { builtInDocs } from "../lib/docs-catalog";
import { resourceDocs } from "../lib/docs-resources";

test("resource library has unique, valid routes across built-in and expanded docs", () => {
  const allDocs = [...builtInDocs, ...resourceDocs];
  const slugs = allDocs.map((doc) => doc.slug);
  assert.equal(new Set(slugs).size, slugs.length, "documentation slugs must be unique");
  for (const doc of resourceDocs) {
    assert.match(doc.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(doc.title.trim().length > 0);
    assert.ok(doc.summary.trim().length > 0);
    assert.ok(doc.content.trim().startsWith("# "));
    assert.ok(doc.content.trim().length > 250, "resource articles should contain substantive guidance");
    assert.ok(doc.category.name.trim().length > 0);
    assert.ok(doc.category.slug.trim().length > 0);
    assert.ok(doc.version.trim().length > 0);
  }
});

test("resource library covers API, framework, operations, security and contribution topics", () => {
  const slugs = new Set<string>(resourceDocs.map((doc) => doc.slug));
  for (const required of [
    "api-overview",
    "first-api-request",
    "nodejs-api-client",
    "api-errors-rate-limits",
    "openapi-contract",
    "docs-authoring",
    "cloudflare-preview-safety",
    "api-key-security",
    "troubleshooting",
    "contributing",
    "21st-labs-integrations"
  ]) {
    assert.ok(slugs.has(required), "missing resource article: " + required);
  }
});
