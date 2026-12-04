import { readFileSync } from "node:fs";

const html = readFileSync("docs/index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];

if (scripts.length !== 1) {
  throw new Error("Expected one inline script; found " + scripts.length);
}

new Function(scripts[0][1]);

const requiredRoutes = [
  "ops/deployments",
  "ops/domains",
  "workspace/code",
  "integrations/github",
  "platform/plugins",
];

for (const route of requiredRoutes) {
  if (!html.includes('href="#/' + route + '"')) {
    throw new Error("Missing navigation route: " + route);
  }
}

if (/huynhthuong\.xyz/i.test(html)) {
  throw new Error("Unexpected huynhthuong.xyz reference in documentation");
}

if (!html.includes('querySelectorAll("#page pre")')) {
  throw new Error("Missing automatic copy controls for every rendered code block");
}
if (!html.includes('document.execCommand("copy")')) {
  throw new Error("Missing clipboard fallback for mobile Safari");
}
if (!html.includes('async function copyCode(button)')) {
  throw new Error("Missing delegated code-copy handler");
}
console.log("Docs JavaScript, navigation, redirect scan and code-copy controls: PASS");
console.log("Docs JavaScript syntax, navigation and redirect scan: PASS");
