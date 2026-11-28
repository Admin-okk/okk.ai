import test from "node:test";
import assert from "node:assert/strict";
import {
  agentElementsRegistryPath, isAllowedMcpMethod, isReadOnlyTwentyFirstTool,
  requiresTwentyFirstApproval, validMcpRequest
} from "../lib/integrations/21st-mcp";

test("MCP method allowlist accepts protocol methods and rejects arbitrary methods",()=>{
  assert.equal(isAllowedMcpMethod("initialize"),true);
  assert.equal(isAllowedMcpMethod("tools/list"),true);
  assert.equal(isAllowedMcpMethod("tools/call"),true);
  assert.equal(isAllowedMcpMethod("admin/delete-account"),false);
});
test("read-only tools do not require approval; generation and unknown tools do",()=>{
  assert.equal(isReadOnlyTwentyFirstTool("search"),true);
  assert.equal(requiresTwentyFirstApproval("tools/call",{name:"get_component"}),false);
  assert.equal(requiresTwentyFirstApproval("tools/call",{name:"generate"}),true);
  assert.equal(requiresTwentyFirstApproval("tools/call",{name:"publish"}),true);
});
test("JSON-RPC payloads are structurally validated",()=>{
  assert.equal(validMcpRequest({jsonrpc:"2.0",id:1,method:"tools/list"}),true);
  assert.equal(validMcpRequest({jsonrpc:"1.0",id:1,method:"tools/list"}),false);
  assert.equal(validMcpRequest({jsonrpc:"2.0",method:1}),false);
});
test("Agent Elements registry proxy accepts only safe fixed paths",()=>{
  assert.equal(agentElementsRegistryPath("index.json"),"/r/index.json");
  assert.equal(agentElementsRegistryPath("agent-chat"),"/r/agent-chat.json");
  assert.equal(agentElementsRegistryPath("../secret"),null);
  assert.equal(agentElementsRegistryPath("a/b"),null);
});

import { createTwentyFirstApprovalToken, verifyTwentyFirstApprovalToken } from "../lib/integrations/21st-approval";
test("signed tool approvals are short-lived and bound to the exact user and tool",async()=>{
  const secret="test-secret-with-more-than-thirty-two-bytes-for-ci";
  const token=await createTwentyFirstApprovalToken(secret,"user-1","generate");
  assert.equal(await verifyTwentyFirstApprovalToken(secret,token,"user-1","generate"),true);
  assert.equal(await verifyTwentyFirstApprovalToken(secret,token,"user-2","generate"),false);
  assert.equal(await verifyTwentyFirstApprovalToken(secret,token,"user-1","publish"),false);
  assert.equal(await verifyTwentyFirstApprovalToken("different-secret-with-more-than-thirty-two-bytes",token,"user-1","generate"),false);
});
