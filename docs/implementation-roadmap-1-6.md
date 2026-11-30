# OPECLAX.AI — Six platform workstreams and 21st Labs integration

Date: 2026-11-28

## Scope and status

| Workstream | Current state | Required implementation |
|---|---|---|
| Documentation Engine | Partial implementation | Versioned content lifecycle, search/indexing, OpenAPI validation, editor/publish workflow |
| Support Case System | Not implemented | Cases, messages, ownership, status transitions, attachments, notifications, audit |
| AI Support | Not implemented | Retrieval over approved docs, citations, provider adapter, quotas, prompt-injection defenses |
| Abuse & Community | Not implemented | Abuse intake, moderation queue, redaction, rate limits, audit, community workflow |
| Account & Billing | Account partial; billing absent | Verification/recovery, account controls, plans, invoice model, provider webhooks |
| Cloudflare Preview | Wrangler target configured; deployment unverified | Isolated D1, CI, OpenNext build, Preview deploy, health/auth smoke tests |

## Existing implementation evidence

- Prisma models already include User, ApiKey, DocCategory, DocPage, ApiUsage, RateLimitBucket and AuditEvent.
- Registration/login/session and API-key/usage foundations exist.
- Documentation listing reads published DocPage records from D1.
- The Support Center currently has a 12-category / 55-resource catalogue; case, AI, abuse, billing and community destinations are not real backend systems.
- Wrangler has an OPECLAX.AI Preview environment, but it currently references the same D1 database ID as the base config. Do not deploy until a separate Preview database is provisioned and verified.
- CI for the current PR branch is failing; no local build or test result is claimed.

## Security and data boundaries

- Do not share the existing D1 database with untrusted Preview workloads.
- Do not add billing/payment infrastructure or paid providers without explicit approval.
- Keep secrets in encrypted Cloudflare Worker secrets, never source, browser bundles, logs or chat.
- Support attachments require content-type/size validation, malware scanning strategy and private object storage before implementation.
- AI Support must retrieve only published/approved documents, cite source documents, and treat retrieved text as untrusted input.
- Abuse reports require privacy-aware evidence handling, rate limiting, retention limits and moderator audit events.

## Recommended implementation sequence

1. Repair and pass CI; validate Prisma schema, typecheck, lint, tests and OpenNext build.
2. Provision a separate Preview D1 database; apply migrations there only; deploy the Preview environment and verify /api/health, registration/login and API key lifecycle.
3. Implement Support Case data model and owner/admin authorization, then create/list/detail/comment/status endpoints.
4. Implement abuse intake and moderation controls; add community features only after abuse controls exist.
5. Implement documentation retrieval and AI Support behind explicit provider configuration, quotas, citations and safety checks.
6. Complete account verification/recovery, then billing integration after provider, pricing and webhook design are approved.

## 21st Labs integration

See the 21st Labs integration catalogue at /integrations/21st-labs.

- 1Code: GitHub repository is archived; reference-only until current product/API availability is confirmed.
- 21st.dev: external component registry; installation is user-initiated and must be reviewed.
- Magic MCP: upstream README says it is superseded by the unified 21st MCP. Current remote endpoint is https://21st.dev/api/mcp; a fresh user-owned key is required.
- 21st Agent SDK: product reference only until official package details, Cloudflare compatibility, isolation and pricing are reviewed.
- Agent Elements: registry reference only until Tailwind v4 and dependency compatibility are reviewed.

No upstream repository is copied into OPECLAX.AI. No external API key is committed or requested in chat.