import test from "node:test";
import assert from "node:assert/strict";
import { twentyFirstLabsProjects } from "../lib/integrations/21st-labs";
test("21st Labs catalogue contains all five requested projects",()=>{assert.deepEqual(twentyFirstLabsProjects.map(p=>p.slug),["1code","21st-dev","21st-mcp","21st-agent-sdk","agent-elements"]);});
test("every external integration has a safe status and requirements",()=>{for(const p of twentyFirstLabsProjects){assert.ok(p.name.length>0);assert.ok(p.description.length>0);assert.match(p.url,/^https:\/\//);assert.match(p.repository,/^https:\/\//);assert.ok(p.integration.length>0);assert.ok(p.requirements.length>0);}});
test("archived 1Code and MCP credential requirements are not overstated",()=>{assert.equal(twentyFirstLabsProjects.find(p=>p.slug==="1code")?.status,"reference-only");assert.equal(twentyFirstLabsProjects.find(p=>p.slug==="21st-mcp")?.status,"requires-credentials");});