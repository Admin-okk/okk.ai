export const TWENTY_FIRST_MCP_ENDPOINT = "https://21st.dev/api/mcp";
export const MCP_ALLOWED_METHODS = new Set([
  "initialize", "notifications/initialized", "ping",
  "tools/list", "tools/call",
  "resources/list", "resources/read",
  "prompts/list", "prompts/get",
  "completion/complete", "logging/setLevel"
]);

export function isAllowedMcpMethod(method: string) {
  return MCP_ALLOWED_METHODS.has(method);
}

export function isReadOnlyTwentyFirstTool(name: string) {
  return new Set([
    "search", "get_component", "get_inspiration", "search_logo", "get_usage"
  ]).has(name);
}

export function requiresTwentyFirstApproval(method: string, params: unknown) {
  if (method !== "tools/call") return false;
  if (!params || typeof params !== "object") return true;
  const name = (params as { name?: unknown }).name;
  return typeof name !== "string" || !isReadOnlyTwentyFirstTool(name);
}

export function validMcpRequest(value: unknown): value is {
  jsonrpc: "2.0"; id?: string | number; method: string; params?: unknown
} {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return v.jsonrpc === "2.0" &&
    typeof v.method === "string" &&
    (v.id === undefined || typeof v.id === "string" || typeof v.id === "number");
}

export function agentElementsRegistryPath(path: string | null) {
  if (!path || path === "index.json") return "/r/index.json";
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(path)) return null;
  return `/r/${path}.json`;
}
