export type OkkResourceDoc = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  version: string;
  category: { name: string; slug: string };
  content: string;
};

/**
 * Curated, versioned first-party guides that extend the existing Docs catalogue.
 * Keep examples aligned with the routes and contracts implemented in this repository.
 */
export const resourceDocs = [
  {
    id: "resource-api-overview",
    title: "OPECLAX.AI API overview",
    slug: "api-overview",
    summary: "Understand the public health endpoint, authenticated sandbox API and OpenAPI contract.",
    version: "v1",
    category: { name: "API reference", slug: "api-reference" },
    content: `# OPECLAX.AI API overview

The current API surface is intentionally small. The OpenAPI contract is published at [openapi.yaml](/openapi.yaml).

## Available endpoints

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | \`/api/health\` | None | Check application and required dependency readiness |
| POST | \`/api/v1/echo\` | Bearer API key with \`echo:write\` scope | Authenticated sandbox request |
| GET | \`/api/keys\` | Developer session | List the signed-in user's API keys |
| POST | \`/api/keys\` | Developer session + same-origin request | Create an API key |
| GET | \`/api/docs\` | None | List published documentation |

The documentation publishing endpoint is administrator-only. It is not a public content submission API.

## Authentication model

The sandbox endpoint uses an API key created from the developer dashboard. Send it in the \`Authorization: Bearer\` header over HTTPS. API keys do not grant administrator privileges.

## Contract boundaries

The echo endpoint is a sandbox example, not a general proxy or a production data API. Only rely on endpoints described in the published OpenAPI document and current route implementation. New endpoints must be added to the contract and tested before they are advertised here.`
  },
  {
    id: "resource-api-echo",
    title: "Make your first authenticated API request",
    slug: "first-api-request",
    summary: "Create an API key and send a validated JSON request to the OPECLAX.AI echo sandbox.",
    version: "v1",
    category: { name: "API reference", slug: "api-reference" },
    content: `# Make your first authenticated API request

This walkthrough uses the implemented \`POST /api/v1/echo\` sandbox endpoint.

## 1. Create an API key

Sign in to the [developer dashboard](/dashboard), create a key with a recognizable name, and copy the raw key immediately. The raw value is returned only once. If you lose it, revoke that key and create another.

The current key creation flow assigns the \`echo:write\` scope.

## 2. Send a request

Keep the key in a server-side environment variable. Do not paste a real key into a browser bundle or commit it to source control.

\`\`\`bash
curl -X POST "$OPECLAX.AI_API_BASE/api/v1/echo" \
  -H "Authorization: Bearer $OPECLAX.AI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello from OPECLAX.AI","sentAt":"2026-11-28T12:00:00.000Z"}'
\`\`\`

Set \`OPECLAX.AI_API_BASE\` to the origin of the environment you are authorized to use. The OpenAPI server entry is a placeholder until an environment host is configured.

## 3. Understand the response

A successful response contains \`data.echo\`, \`data.receivedAt\`, and \`meta\` fields for the request ID and rate-limit state. The response also includes \`X-Request-Id\`, \`X-RateLimit-Limit\` and \`X-RateLimit-Remaining\` headers.

## Request validation

- \`message\` is required and must contain 1–2000 characters.
- \`sentAt\` is optional and must be a valid ISO date-time.
- The API key must include \`echo:write\`.

## Common errors

| Status | Meaning |
| --- | --- |
| 400 | Invalid JSON payload or message |
| 401 | Missing or invalid API key |
| 403 | API key does not include \`echo:write\` |
| 429 | Per-minute key limit exceeded |

A 429 response includes \`Retry-After: 60\`. Respect the limit instead of retrying continuously.`
  },
  {
    id: "resource-api-javascript",
    title: "Call the OPECLAX.AI API from Node.js",
    slug: "nodejs-api-client",
    summary: "Use native fetch from a trusted Node.js runtime without exposing credentials in client-side code.",
    version: "v1",
    category: { name: "Framework guides", slug: "framework-guides" },
    content: `# Call the OPECLAX.AI API from Node.js

Use a server-side runtime such as a Node.js route handler, worker or backend job. Never expose an OPECLAX.AI API key in a React client component, static HTML or public environment variable.

## Configure environment variables

\`\`\`bash
OPECLAX.AI_API_BASE=https://your-okk-host.example
OPECLAX.AI_API_KEY=okk_live_replace_with_your_key
\`\`\`

The hostname above is a placeholder. Use the exact base URL supplied for your authorized OPECLAX.AI environment.

## Minimal client

\`\`\`ts
const baseUrl = process.env.OPECLAX.AI_API_BASE;
const apiKey = process.env.OPECLAX.AI_API_KEY;

if (!baseUrl || !apiKey) {
  throw new Error("OPECLAX.AI_API_BASE and OPECLAX.AI_API_KEY are required");
}

const response = await fetch(new URL("/api/v1/echo", baseUrl), {
  method: "POST",
  headers: {
    authorization: \`Bearer \${apiKey}\`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ message: "Hello from Node.js" }),
});

const payload = await response.json();

if (!response.ok) {
  throw new Error(
    \`OPECLAX.AI request failed (\${response.status}): \${payload?.error?.message ?? "Unknown error"}\`,
  );
}

console.log(payload.data.echo);
\`\`\`

## Production guidance

- Store the key in a server-side secret manager.
- Use HTTPS and restrict access to the secret.
- Do not log authorization headers or raw key values.
- Handle 401, 403 and 429 responses explicitly.
- Apply bounded retries with backoff only to transient failures; do not retry authentication or validation errors.`
  },
  {
    id: "resource-api-errors",
    title: "API errors and rate limits",
    slug: "api-errors-rate-limits",
    summary: "Handle validation, authentication, scope and rate-limit errors from the sandbox API.",
    version: "v1",
    category: { name: "API reference", slug: "api-reference" },
    content: `# API errors and rate limits

The sandbox API returns structured errors with a machine-readable code, message and request ID.

## Error reference

| HTTP status | Error code | Recommended action |
| --- | --- | --- |
| 400 | \`INVALID_ARGUMENT\` | Validate the JSON body and message length |
| 401 | \`UNAUTHORIZED\` | Check that the key exists, is valid and is sent as a Bearer token |
| 403 | \`INSUFFICIENT_SCOPE\` | Create/use a key with the required scope |
| 429 | \`RATE_LIMITED\` | Wait for the retry window before sending another request |

## Rate-limit metadata

Successful echo responses include the configured per-key limit, remaining requests and reset time in \`meta.rateLimit\`. Response headers expose \`X-RateLimit-Limit\` and \`X-RateLimit-Remaining\`. A rate-limited response includes \`Retry-After: 60\` and a reset timestamp in its error payload.

The exact per-key limit is configured by the platform. Do not assume a fixed quota in your application.

## Retry strategy

1. Do not retry 400, 401 or 403 without correcting the request or credentials.
2. On 429, pause for the supplied retry interval.
3. For network errors or 5xx responses, use a small bounded retry count and exponential backoff with jitter.
4. Log the request ID and status, never the bearer token.

## Request IDs

Include the returned request ID when reporting an issue. It helps correlate a client report with server-side telemetry without disclosing credentials.`
  },
  {
    id: "resource-api-openapi",
    title: "Explore the OpenAPI contract",
    slug: "openapi-contract",
    summary: "Use the published OpenAPI 3.1 file as the source of truth for supported API operations.",
    version: "v1",
    category: { name: "API reference", slug: "api-reference" },
    content: `# Explore the OpenAPI contract

OPECLAX.AI publishes its initial API contract as [OpenAPI YAML](/openapi.yaml). The contract currently describes the health endpoint and authenticated echo sandbox.

## Contract contents

- OpenAPI version: 3.1.0
- API title: OPECLAX.AI Developer API
- Contract version: 1.0.0
- Authentication scheme: HTTP Bearer API key
- Health check: \`GET /api/health\`
- Sandbox operation: \`POST /api/v1/echo\`

## Use the contract

You can import \`/openapi.yaml\` into an OpenAPI-compatible editor or client generator. The server URL is intentionally a placeholder; configure it for the target environment before generating a client.

## Keep it accurate

When an API route changes, update both \`openapi/okk.v1.yaml\` and the public copy in \`public/openapi.yaml\`. Include request constraints, authentication requirements, response schemas and error statuses. Do not document planned endpoints as if they were available.`
  },
  {
    id: "resource-docs-authoring",
    title: "Write and publish OPECLAX.AI documentation",
    slug: "docs-authoring",
    summary: "Follow the existing D1-backed Markdown documentation workflow and administrator publishing boundary.",
    version: "v1",
    category: { name: "Documentation", slug: "documentation" },
    content: `# Write and publish OPECLAX.AI documentation

The Docs index combines published D1-backed pages with the reviewed built-in resource catalogue. Public article routes render Markdown using the existing Docs article layout.

## Documentation page fields

A documentation page includes:

- \`title\`, \`slug\`, \`summary\` and Markdown \`content\`
- \`version\` and an existing \`categorySlug\`
- \`status\`: \`DRAFT\` or \`PUBLISHED\`

## Publishing API

\`POST /api/docs\` requires an authenticated administrator session and a same-origin request. The route validates the payload and category before creating a page. Public listing and article queries expose only records with \`PUBLISHED\` status.

Example payload:

\`\`\`json
{
  "title": "Deploy an integration",
  "slug": "deploy-an-integration",
  "summary": "Configure and verify an integration safely.",
  "version": "v1",
  "categorySlug": "deployment",
  "status": "DRAFT",
  "content": "# Deploy an integration\n\nWrite reviewed Markdown here."
}
\`\`\`

## Editorial checklist

1. Verify every endpoint and command against the current repository.
2. Use safe placeholder values instead of credentials.
3. Include prerequisites, expected output and common failure modes.
4. Test internal links and code blocks.
5. Keep new material in draft until reviewed by an administrator.

Built-in resources are maintained in source control and do not require a database migration.`
  },
  {
    id: "resource-cloudflare-preview",
    title: "Cloudflare Preview deployment safety",
    slug: "cloudflare-preview-safety",
    summary: "Understand the OpenNext Worker Preview workflow and the D1 isolation gate before deployment.",
    version: "v1",
    category: { name: "Platform operations", slug: "platform-operations" },
    content: `# Cloudflare Preview deployment safety

OPECLAX.AI is a Next.js application deployed through the OpenNext Cloudflare adapter. It is not a static-only site: server routes and a D1 database binding are part of the runtime.

## Local validation

\`\`\`bash
npm ci
npm run typecheck
npm run lint
npm run test
npm run db:validate
npm run cf:build
\`\`\`

Use Node.js 22.12.0 or newer as declared by the project.

## Remote Preview gate

Before a remote deployment:

1. Confirm the Cloudflare account and target Worker.
2. Verify that the Preview environment uses a dedicated D1 database ID.
3. Confirm that the base and Preview D1 bindings do not point to the same database.
4. Review migration files before applying them to the isolated Preview database.
5. Deploy only the Preview environment after the isolation check passes.
6. Verify \`/api/health\`, Docs listing, article routes, authentication and API-key lifecycle.

## Current repository warning

The checked-in Wrangler configuration has used the same D1 database ID in the base and \`preview\` environment bindings. Treat remote deployment and migrations as blocked until a separate Preview database is provisioned and its ID is configured. This guide deliberately does not provide a deployment command that could write to a shared database.

Production deployment, DNS changes and database migrations require explicit authorization.`
  },
  {
    id: "resource-security-api-keys",
    title: "API key security checklist",
    slug: "api-key-security",
    summary: "Protect bearer credentials with least privilege, secure storage, rotation and safe observability.",
    version: "v1",
    category: { name: "Security", slug: "security" },
    content: `# API key security checklist

An OPECLAX.AI API key is a bearer credential. Anyone who obtains it may be able to call the operations granted by its scopes.

## Required controls

- Store keys only in trusted server-side secret storage.
- Send keys only over HTTPS using the Authorization header.
- Keep the smallest required scope; the current echo sandbox requires \`echo:write\`.
- Do not place keys in source files, browser bundles, public environment variables, screenshots, issue reports or chat.
- Do not log authorization headers or raw key values.
- Restrict secret access to the smallest set of runtime identities.
- Rotate a key after suspected exposure and remove unused credentials.

## One-time display

The API key creation endpoint returns the raw key once. The database stores a hash and the dashboard can list key metadata, not recover the original secret. Copy the value into your secret manager at creation time.

## Separate identities and environments

Use different keys for development, Preview and Production. Never reuse a Production key in a Preview environment or expose a key to untrusted pull-request workflows.

## Incident response

1. Revoke the exposed key from the dashboard.
2. Create a replacement with only the required scope.
3. Update the secret in the authorized runtime.
4. Review usage and audit events for unexpected activity.
5. Record the request IDs and time window for investigation.`
  },
  {
    id: "resource-platform-troubleshooting",
    title: "Troubleshoot common OPECLAX.AI issues",
    slug: "troubleshooting",
    summary: "Diagnose common Docs, API authentication, rate-limit and Preview configuration problems.",
    version: "v1",
    category: { name: "Troubleshooting", slug: "troubleshooting" },
    content: `# Troubleshoot common OPECLAX.AI issues

## Docs page is missing

- Confirm the slug is correct.
- Database-backed pages must have \`PUBLISHED\` status.
- Built-in resources are served from the source-controlled catalogue.
- If D1 is unavailable, the Docs index may fall back to built-in content; check the application health endpoint and Worker logs.

## API returns 401

- Confirm the request uses \`Authorization: Bearer <key>\`.
- Check that the key has not been revoked or expired.
- Do not send a dashboard session cookie in place of an API key.

## API returns 403

The key may be valid but lack the required \`echo:write\` scope. Use a key created for the sandbox operation.

## API returns 429

Respect \`Retry-After\` and inspect \`meta.rateLimit\`. Avoid aggressive retry loops.

## Health endpoint returns 503

A required dependency may be unavailable. Check the response body and runtime logs. Do not infer that the whole platform is healthy from a successful static page render.

## Preview deployment is blocked

Check the GitHub Actions runner state first. A job with no runner assigned and no steps is an infrastructure/runner failure, not evidence of an application compilation error. Separately verify the Preview D1 database ID before running remote migrations or deployment.

## Report a reproducible issue

Include the route, HTTP status, request ID, environment and minimal reproduction steps. Remove secrets, session cookies, personal data and authorization headers before sharing logs.`
  },
  {
    id: "resource-contributing",
    title: "Contribute to OPECLAX.AI",
    slug: "contributing",
    summary: "Prepare focused changes with tests, documentation updates and a Preview-first pull request.",
    version: "v1",
    category: { name: "Open source", slug: "open-source" },
    content: `# Contribute to OPECLAX.AI

Thanks for helping improve the open developer platform. Keep changes focused, verifiable and safe to review.

## Development setup

- Node.js 22.12.0 or newer
- npm
- Git

\`\`\`bash
npm ci
npm run dev
\`\`\`

## Before opening a pull request

\`\`\`bash
npm run typecheck
npm run lint
npm run test
npm run db:validate
npm run cf:build
\`\`\`

## Pull request expectations

1. Create a feature branch from the intended parent branch.
2. Explain the user-facing change and implementation boundary.
3. Add or update tests for changed behavior.
4. Update Docs and OpenAPI contracts when routes or API behavior change.
5. Keep secrets, tokens and personal data out of commits and logs.
6. Use Preview for validation; do not deploy Production or change DNS as part of an ordinary contribution.
7. Call out checks that could not run and explain why.

## Scope and licensing

OPECLAX.AI is licensed under CC0-1.0. Verify the license of any third-party source, asset or dependency before copying it into the repository. Prefer linking to upstream projects when redistribution rights or compatibility are unclear.`
  },
  {
    id: "resource-21st-integrations",
    title: "21st Labs integration catalogue",
    slug: "21st-labs-integrations",
    summary: "Understand which 21st Labs references are documented, available for evaluation or still pending validation.",
    version: "v1",
    category: { name: "Integrations", slug: "integrations" },
    content: `# 21st Labs integration catalogue

The [21st Labs integration page](/integrations/21st-labs) is a source-discovery catalogue. A catalogue entry is not proof that an external service is authenticated, deployed or supported in production.

## Integration boundaries

- 1Code is an archived upstream repository and remains reference-only.
- 21st.dev is an external component registry; users initiate and review installation.
- Magic MCP has been superseded upstream by the unified 21st MCP. A fresh user-owned key is required for authenticated access.
- 21st Agent SDK remains a product reference until package details, Cloudflare compatibility, isolation and pricing are validated.
- Agent Elements remains a reference until Tailwind and dependency compatibility are checked.

## Safe integration workflow

1. Read the upstream documentation and license.
2. Verify package name, release status and supported runtime.
3. Review permissions and data sent to the service.
4. Confirm cost and account requirements.
5. Keep credentials in server-side secrets.
6. Add integration tests and document unsupported behavior.

Do not copy upstream source wholesale or advertise an integration as live until the end-to-end flow has been verified.`
  }
] as const satisfies readonly OkkResourceDoc[];
