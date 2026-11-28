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

console.log("Docs JavaScript syntax, navigation and redirect scan: PASS");
