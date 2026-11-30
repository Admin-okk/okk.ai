# 21st Labs integration in OPECLAX.AI

The OPECLAX.AI integration directory is available at /integrations/21st-labs.

## Projects

| Project | OPECLAX.AI integration boundary |
|---|---|
| 1Code | Reference-only. GitHub marks 21st-dev/1code archived. Do not assume its task API is currently supported. |
| 21st.dev | External component registry. Users review and install components in their own branch. |
| Magic MCP / 21st MCP | The upstream 21st-dev/magic-mcp README says Magic MCP has been replaced by unified 21st MCP. Remote endpoint: https://21st.dev/api/mcp. Requires a fresh API key from https://21st.dev/mcp. |
| 21st Agent SDK | Product/architecture reference at https://21st.dev/agents; no SDK dependency added until package identity and Workers compatibility are verified. |
| Agent Elements | React 19 component registry; upstream requires Tailwind v4. OPECLAX.AI currently does not declare Tailwind, so no bulk install is performed. |

## MCP connection contract

When credentials are explicitly configured, keep the key server-side as an encrypted Worker secret. A remote MCP client configuration conceptually uses:
- URL: https://21st.dev/api/mcp
- Header: x-api-key: user-owned secret

Do not place the secret in client JavaScript, static JSON, repository files, issue comments or logs. On connection, discover tools with tools/list, apply an allowlist, enforce per-user quotas and require approval for any tool that can write or publish.

## Component installation contract

- Review source, license, dependency tree and generated files.
- Verify React, Tailwind and Next.js compatibility.
- Install only after user selection and into a feature branch.
- Never execute registry-provided scripts automatically as part of browsing.
- Keep third-party UI components separate from privileged server actions.

## Not done by this PR

- No 21st API key has been provisioned.
- No remote MCP connection or tool call has been executed.
- No Agent SDK runtime has been deployed.
- No Agent Elements component has been installed.
- No 1Code API task has been submitted.