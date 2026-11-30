# OPECLAX.AI — Seven-project delivery plan

This plan defines seven coordinated projects inside this repository. It is a delivery map, not a claim that every feature is already implemented or deployed.

## Repository boundary

- Canonical repository: zskbot/OPECLAX.AI
- Default integration branch: main
- All seven projects stay in this repository and share its CI, security policy and release process.
- The separate zskbot/OPECLAX repository is outside this plan.
- Cloudflare work is Preview-first. DNS, Production, database migrations and secrets remain untouched unless separately authorized.

## Project portfolio

| ID | Project | Main repository areas | Current baseline | Delivery target |
|---|---|---|---|---|
| P1 | Core Platform & Product UI | app/, app/globals.css, app/layout.tsx | Home, dashboard, docs, platform and support surfaces exist | Consistent responsive shell, navigation, loading/error states, accessibility and route smoke tests |
| P2 | AIEngine & Model Runtime | lib/ai/engine.ts, registry.ts, session-manager.ts, types.ts | Engine, provider registry, session manager and event hooks exist | Deterministic provider policy, capability truth, cancellation, bounded sessions, fallback telemetry and adapter contract tests |
| P3 | Browser AI Adapter SDK | lib/ai/browser-builtins.ts, tests/ai-browser-adapters.test.ts | Seven browser APIs are represented through one adapter | Per-adapter capability checks, browser support matrix, mock-only checks and Safari/Chromium compatibility evidence |
| P4 | Unified AI Gateway | lib/ai/remote.ts, app/api/ai/gateway/route.ts | OpenAI, Claude, Codex and Fusion routing foundations exist | Server-only credentials, strict request validation, quotas, timeout/retry policy, safe error redaction and provider contract tests |
| P5 | Developer Identity & API | app/api/auth/, app/api/keys/, app/api/usage/, lib/security.ts | Registration/login, signed sessions, API keys and usage foundations exist | Session hardening, ownership/scope tests, account recovery design, audit coverage and API contract verification |
| P6 | Cloud Infrastructure & DevOps | wrangler*.jsonc, .github/workflows/, .gitlab-ci.yml, migrations/ | OpenNext and isolated Preview configuration exist | Green CI, reproducible Worker Preview, isolated D1 verification, health smoke tests and deployment rollback evidence |
| P7 | Docs & Integration Ecosystem | app/docs/, docs/, openapi/, app/integrations/ | Docs catalogue, Ask retrieval, OpenAPI and 21st Labs references exist | Versioned docs, searchable API reference, generated examples, verified integration adapters and contribution guidance |

## Shared delivery gates

1. Every feature is developed on a feature branch and proposed through a PR.
2. CI must pass: dependency install, Prisma validation, TypeScript, ESLint, unit tests and OpenNext build.
3. Security-sensitive changes require explicit tests for authorization, ownership, input bounds, secret redaction and abuse limits.
4. Provider adapters use mocks in CI. CI must not download real models or require paid inference.
5. Cloudflare Preview must use its isolated Preview binding. Do not run migrations as part of a routine code build.
6. Verify Preview routes and health before marking a feature complete. No Production deployment, DNS update, custom-domain route or secret mutation is included.
7. GitHub auto-merge remains disabled for a PR until the repository's active ruleset requires all relevant checks and independent approval.

## Delivery waves

### Wave 0 — Repository and CI foundation
- Confirm this repository and its main branch as the only target.
- Stabilize required checks and remove misleading or duplicated workflow behavior.
- Keep the guarded auto-merge workflow paused until branch protection is verifiably active.
- Run the full test/build suite and repair failures before expanding runtime scope.

### Wave 1 — Shared platform and AI core
- P1: unify app shell and route-level verification.
- P2: fix capability and fallback semantics; deduplicate concurrent browser model session creation.
- P3: make the seven browser adapters pass one consistent mock contract.

### Wave 2 — Gateway and identity
- P4: validate provider routing, timeout behavior, retry eligibility and redacted errors.
- P5: verify session and API-key ownership, scope enforcement, revocation and usage accounting.

### Wave 3 — Preview infrastructure and docs
- P6: verify the isolated Preview target and OpenNext output; do not migrate D1 unless a separate review authorizes it.
- P7: publish the architecture, API contract and integration status with clear implemented/planned labels.

### Wave 4 — End-to-end release candidate
- Browser checks on Safari iOS and Chromium.
- API health, auth, key lifecycle, gateway mock and documentation smoke tests.
- Security review, changelog and release-candidate report.
- Production remains a separate explicit decision.

## Initial implementation started in this branch

- AIEngine now permits capability-check fallback only for explicitly retryable AIProviderError failures.
- Provider resolution now requires confirmed availability; unknown/downloadable states are not silently treated as ready.
- Browser model session creation is deduplicated when concurrent requests target the same session key.
- Regression tests cover those conditions and session disposal behavior.
- The six-workstream roadmap was corrected to reflect the dedicated isolated Preview D1 binding and to distinguish configured infrastructure from verified runtime.

## Completion reporting

A project is complete only when its acceptance tests pass and evidence is attached to its PR. A code file, configuration entry, UI surface or provider name alone is not proof of a working integration.
