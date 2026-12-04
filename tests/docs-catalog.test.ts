import test from "node:test";
import assert from "node:assert/strict";
import { builtInDocs } from "../lib/docs-catalog";

test("built-in documentation catalogue has unique, valid routes", () => {
  const slugs = builtInDocs.map((doc) => doc.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const doc of builtInDocs) {
    assert.match(doc.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(doc.title.trim().length > 0);
    assert.ok(doc.summary.trim().length > 0);
    assert.ok(doc.content.trim().length > 80);
    assert.ok(doc.category.name.trim().length > 0);
  }
});

test("built-in catalogue includes onboarding, docs publishing, API security and Ask OPECLAX.AI", () => {
  const slugs = new Set<string>(builtInDocs.map((doc) => doc.slug));
  for (const required of ["getting-started", "publishing-docs", "api-authentication", "ask-okk", "replitlm-inference", "preview-deployment"]) {
    assert.ok(slugs.has(required), "missing built-in docs route: " + required);
  }
});
