import assert from "node:assert/strict";
import test from "node:test";
import { ecosystemRepositories } from "../lib/ecosystem-repositories";

test("ecosystem registry has unique repository identities", () => {
  const identities = ecosystemRepositories.map((item) => `${item.owner.toLowerCase()}/${item.name.toLowerCase()}`);
  assert.equal(new Set(identities).size, identities.length);
});

test("ecosystem registry links only to HTTPS repositories", () => {
  for (const item of ecosystemRepositories) {
    assert.equal(new URL(item.url).protocol, "https:");
    assert.match(item.url, /^https:\/\/github\.com\//);
  }
});

test("ecosystem registry keeps private access explicit", () => {
  const privateEntries = ecosystemRepositories.filter((item) => "access" in item && item.access === "private");
  assert.deepEqual(privateEntries.map((item) => `${item.owner}/${item.name}`), ["OCodejs/eve-chat-template"]);
});

test("ecosystem registry does not include excluded backend Preview", () => {
  const excludedPreviewHost = ["backend-server-preview", "vercel.app"].join(".");
  assert.equal(ecosystemRepositories.some((item) => item.url.includes(excludedPreviewHost)), false);
});
