import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("docs/index.html", "utf8");
const scriptStart = html.indexOf("<script>") + "<script>".length;
const scriptEnd = html.indexOf("</script>", scriptStart);
assert.ok(scriptStart >= "<script>".length && scriptEnd > scriptStart, "documentation inline script must exist");
const script = html.slice(scriptStart, scriptEnd);
new Function(script);

const dataMarker = "const docsNavGroups = ";
const dataStart = script.indexOf(dataMarker);
assert.ok(dataStart >= 0, "reference navigation data must be embedded in the docs bundle");
const jsonStart = dataStart + dataMarker.length;
const jsonEnd = script.indexOf("];", jsonStart) + 1;
const groups = JSON.parse(script.slice(jsonStart, jsonEnd));

test("reference docs contain every requested navigation group", () => {
  assert.deepEqual(groups.map((group: { title: string }) => group.title), [
    "Get Started", "Plans & Pricing", "Interactive Mode", "Desktop App",
    "Reference", "Troubleshooting", "Resources", "Harness Engineering",
  ]);
});

test("reference docs contain all requested article entries with unique routes", () => {
  const items = groups.flatMap((group: { slug: string; items: string[][] }) => group.items.map((item) => ({
    group: group.slug, title: item[0], tag: item[1] || "",
  })));
  assert.equal(items.length, 58);
  const slug = (value: string) => value.toLowerCase().replace("/", "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const routes = items.map((item) => item.group + "/" + slug(item.title));
  assert.equal(new Set(routes).size, routes.length, "reference routes must be unique");
  for (const title of [
    "Introduction", "Quickstart", "Common Workflows", "Pricing & Limits", "Usage Limits",
    "GOAT Plan", "Pro Plan", "MOAT membership", "Plan Mode", "Permissions", "Memory",
    "Taste", "Agents", "Skills", "MCP", "Hooks", "Mods", "Tools", "Context & Compaction",
    "Sessions & Checkpoints", "Background Tasks", "Git Worktrees", "Headless Mode",
    "IDE Extensions", "IDE Integration", "ACP", "Vision", "Windows", "BYOK Providers",
    "Settings & Config", "Import", "/design", "/goal", "/loop", "Remote control",
    "Artifacts", "Cloud", "Studio", "CLI Reference", "Slash Commands", "Common Issues",
    "FAQs", "Telemetry", "Error Codes", "Security & Privacy", "Zero Data Retention",
    "Legal", "Changelog", "Tool Call Repairs", "The Read Tool", "The Shell Tool",
    "What's New in v1",
  ]) assert.ok(items.some((item) => item.title === title), "missing navigation item: " + title);
  assert.equal(items.find((item) => item.title === "GOAT Plan")?.tag, "NEW");
  assert.equal(items.find((item) => item.title === "Pro Plan")?.tag, "NEW");
  assert.equal(items.find((item) => item.title === "Cloud")?.tag, "BETA");
});

test("existing OPECLAX platform navigation remains available", () => {
  for (const route of ["ops/deployments", "ops/domains", "workspace/code", "integrations/github", "platform/plugins"]) {
    assert.ok(html.includes('data-page="' + route + '"'), "legacy route was removed: " + route);
  }
  assert.ok(html.includes("Search the docs..."));
  assert.ok(html.includes('alt="OPECLAX.AI"'));
});
