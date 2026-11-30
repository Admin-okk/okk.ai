import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const wikiRoot = path.join(root, "wiki");
const markdownFiles = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      markdownFiles.push(absolute);
    }
  }
}

if (!existsSync(wikiRoot)) {
  console.error("Wiki directory not found: wiki/");
  process.exit(1);
}

walk(wikiRoot);
const failures = [];

for (const file of markdownFiles) {
  const source = await import("node:fs/promises").then(({ readFile }) =>
    readFile(file, "utf8"),
  );
  const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;

  for (const match of source.matchAll(linkPattern)) {
    const rawTarget = match[1].trim().replace(/^<|>$/g, "");
    const target = rawTarget.split(/\s+/)[0];
    if (!target || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;

    const [pathname] = target.split(/[?#]/, 1);
    if (!pathname) continue;

    let decoded;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      failures.push(`${path.relative(root, file)}: invalid URL encoding in "${target}"`);
      continue;
    }

    const resolved = path.resolve(path.dirname(file), decoded);
    if (!resolved.startsWith(root + path.sep) || !existsSync(resolved)) {
      failures.push(`${path.relative(root, file)}: broken local link "${target}"`);
      continue;
    }

    if (!statSync(resolved).isFile() && !statSync(resolved).isDirectory()) {
      failures.push(`${path.relative(root, file)}: unsupported link target "${target}"`);
    }
  }
}

if (failures.length) {
  console.error(`Wiki link check failed (${failures.length} issue(s)):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Wiki link check passed: ${markdownFiles.length} Markdown file(s) scanned.`);
