# OPECLAX.AI 21st Labs API Integration

## API surface

### 21st MCP Streamable HTTP proxy

- `GET /api/integrations/21st/mcp/status` — authenticated connection status; never returns the secret.
- `POST /api/integrations/21st/mcp/approval` — issue a 2-minute, user/session-bound signed approval token for one named non-read-only tool.
- `POST /api/integrations/21st/mcp` — authenticated JSON-RPC proxy to `https://21st.dev/api/mcp`.
- `GET /api/integrations/21st/mcp` — authenticated server-to-client SSE stream (requires `Accept: text/event-stream`).
- `DELETE /api/integrations/21st/mcp` — authenticated MCP session termination (requires `Mcp-Session-Id`).
- Required server secret: `TWENTY_FIRST_API_KEY`.
- Obtain a new key at `https://21st.dev/mcp`; retired Magic MCP keys were reset.
- Supported protocol methods: initialize, ping, tools/list, tools/call, resources/list/read, prompts/list/get, completion/complete and logging/setLevel.
- Request limit: 64 KB; rate limit: 30 requests/minute per IP fingerprint; upstream timeout: 20 seconds.
- OPECLAX.AI allows only known MCP protocol methods. Read-only tools (search, get_component, get_inspiration, search_logo, get_usage) can be called without an approval header. Generation, iteration, publishing and unknown tools require a short-lived signed token bound to the current OPECLAX.AI user and exact tool name. First call the approval endpoint after user confirmation, then pass its returned token in `x-okk-tool-approval`. Tokens expire after 2 minutes and cannot be reused by another account.
- Upstream MCP session/protocol headers are forwarded across POST, GET/SSE and DELETE; API key is injected server-side and never forwarded to the browser.
- All calls are audited without logging prompts, tool arguments or credentials.

Example client request after authentication:

```http
POST /api/integrations/21st/mcp
Content-Type: application/json
Accept: application/json, text/event-stream
```

```json
{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
```

For a tool that may generate or publish content, first request a signed approval after the user confirms:

```http
POST /api/integrations/21st/mcp/approval
Content-Type: application/json

{"toolName":"generate"}
```

Then send the returned token in the `x-okk-tool-approval` header on the `tools/call` request.

### Agent Elements registry proxy

- `GET /api/integrations/21st/registry?source=agent-elements` — fetch registry index.
- `GET /api/integrations/21st/registry?source=agent-elements&component=agent-chat` — fetch one component manifest.
- Only fixed upstream host `agent-elements.21st.dev` is allowed.
- Slugs are validated; no arbitrary URL proxy is exposed.
- Public registry responses are cached for five minutes.
- Upstream requirements: React 19, Tailwind v4 and shadcn initialization. OPECLAX.AI has React 19 but has not adopted Tailwind v4; installation is not automatic.

## Other 21st Labs projects

- 21st.dev component search and code retrieval are accessed through the unified 21st MCP. There is no separate undocumented REST API invented by OPECLAX.AI.
- 21st Agent SDK remains an external product/runtime reference. No package or runtime endpoint is added until official package identity, API contract, Cloudflare compatibility and pricing are confirmed.
- 1Code is reference-only because its public repository is archived. No active API is assumed.
- The component registry and MCP tools are separate surfaces; registry fetch does not execute or install code.

## Configuration

Add `TWENTY_FIRST_API_KEY` using the encrypted Cloudflare Worker secret store for the Preview environment only (for example, `wrangler secret put TWENTY_FIRST_API_KEY --env preview`). Never add it to `.env.example`, GitHub source, browser variables (`NEXT_PUBLIC_*`), logs or chat.

Do not deploy until a separate Preview D1 database is configured.