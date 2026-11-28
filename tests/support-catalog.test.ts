import test from "node:test";
import assert from "node:assert/strict";
import { supportCategories, supportItems, getSupportItem } from "../lib/support-catalog";

test("support catalogue contains the complete 12-category, 55-resource inventory", () => {
  assert.equal(supportCategories.length, 12);
  assert.equal(supportItems.length, 55);
});

test("every category and resource has a unique stable slug", () => {
  const categorySlugs = supportCategories.map((category) => category.slug);
  const itemSlugs = supportItems.map((entry) => entry.slug);
  assert.equal(new Set(categorySlugs).size, categorySlugs.length);
  assert.equal(new Set(itemSlugs).size, itemSlugs.length);
  for (const entry of supportItems) {
    assert.match(entry.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(entry.title.trim().length > 0);
    assert.ok(entry.summary.trim().length > 0);
    assert.ok(entry.capabilities.length > 0);
  }
});

test("resource lookup resolves known slugs and safely misses unknown slugs", () => {
  assert.equal(getSupportItem("workers")?.title, "Workers");
  assert.equal(getSupportItem("invoices")?.categorySlug, "billing-tax-compliance");
  assert.equal(getSupportItem("not-a-real-resource"), undefined);
});
