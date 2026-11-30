# OPECLAX.AI — Platform workstreams and 21st Labs integration

Date: 2026-11-30

## Canonical execution scope\n\nThe active delivery contract is [OPECLAX.AI — Ten parallel delivery workstreams](opeclax-10-workstreams.md). This older six-workstream view remains useful for support and account-system planning, but it does not replace the ten-group product and engineering scope.\n\n## Scope and current evidence

| Workstream | Repository state | Remaining delivery |
|---|---|---|
| Documentation Engine | Catalogue, Markdown pages, OpenAPI contract and admin APIs exist | Versioned publishing, indexing, contract validation and editor workflow |
| Support Case System | Support catalogue and route surfaces exist; case persistence is not implemented | Cases, messages, ownership, status transitions, private attachments, notifications and audit |
| AI Support | Retrieval-only documentation assistant and AI core foundations exist | Grounded answer generation, citations, quotas, provider policy and prompt-injection defenses |
| Abuse & Community | Community and support UI surfaces exist | Abuse intake, moderation queue, redaction, rate limits and audited community actions |
| Account & Billing | Registration, login, sessions, API keys and usage foundations exist | Verification, recovery, stronger admin auth, plans and billing webhooks |
| Cloudflare Preview | The isolated Preview deployment is recorded as completed; HTTP route verification remains pending | CI, OpenNext build, isolated Preview health and authenticated smoke tests |

## Existing implementation evidence

- Prisma models include User, ApiKey, DocCategory, DocPage, ApiUsage, RateLimitBucket and AuditEvent.
- Registration/login/session and API-key/usage foundations are present in the application.
- Documentation listing reads published DocPage records from D1.
- The Support Center has a 12-category / 55-resource catalogue; those catalogue entries are not equivalent to a persisted case-management backend.
- wrangler.jsonc configures the default D1 binding okk-preview and overrides the Preview binding with the dedicated okk-preview-isolated database. The Preview database has a different database ID from the default binding.
- The repository includes a Preview-only migration config. No migration is run by this roadmap change.
- The platform tracker records a successful isolated Preview build from commit 92e56e1. This is not proof that all application routes or authenticated flows are healthy; verify /api/health and route smoke tests before claiming runtime readiness.

## Security and data boundaries

- Keep untrusted Preview workloads isolated from shared or Production data.
- Do not add billing/payment infrastructure or paid providers without explicit approval.
- Keep secrets in encrypted Cloudflare Worker secrets; never commit them or print them in logs or chat.
- Support attachments require content-type/size validation, a malware-scanning strategy and private object storage before implementation.
- AI Support must retrieve only published/approved documents, cite source documents and treat retrieved text as untrusted input.
- Abuse reports require privacy-aware evidence handling, rate limiting, retention limits and moderator audit events.

## Delivery sequence

1. Stabilize CI and AI provider contracts; validate Prisma, TypeScript, lint, unit tests and OpenNext build.
2. Verify the existing isolated Preview configuration, then deploy Preview and test /api/health, registration/login and API-key lifecycle. Do not run D1 migrations until separately reviewed.
3. Implement Support Case persistence and owner/admin authorization, then create/list/detail/comment/status endpoints.
4. Implement abuse intake and moderation controls before expanding community interactions.
5. Extend documentation retrieval into grounded AI Support with citations, provider policy, quotas and safety checks.
6. Complete account verification/recovery and administrator hardening; design billing only after provider, pricing and webhook approval.

## 21st Labs integration

See the 21st Labs integration catalogue at /integrations/21st-labs.

- 1Code: reference-only until current product/API availability is confirmed.
- 21st.dev: external component registry; installation is user-initiated and dependencies must be reviewed.
- 21st MCP: integration reference; a user-owned credential is required before live connection.
- 21st Agent SDK and Agent Elements: reference-only until package details, Cloudflare compatibility, isolation and pricing are reviewed.

No upstream repository is copied into OPECLAX.AI. No external API key is committed or requested in chat.
