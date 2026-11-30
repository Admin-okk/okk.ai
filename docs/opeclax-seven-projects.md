# OPECLAX.AI — Initial seven-project foundation map

This is the initial foundation grouping retained for historical traceability. The canonical current scope is the [ten-workstream delivery plan](opeclax-10-workstreams.md), which separates Provider Registry, Security & Observability and QA/CI/CD into their own workstreams. This seven-project grouping is not the complete current scope and is not a claim that every feature is implemented or deployed.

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


## P3 — Browser AI adapter contract

The browser adapter is a local-runtime integration. It does not silently route text to a remote OPECLAX.AI endpoint.

| Task | Browser API | Session method | Adapter status |
|---|---|---|---|
| Translate | `Translator` | `translate()` | Implemented; mock contract checked |
| Detect language | `LanguageDetector` | `detect()` | Implemented; mock contract checked |
| Summarize | `Summarizer` | `summarize()` | Implemented; mock contract checked |
| Prompt | `LanguageModel` | `prompt()` | Implemented; mock contract checked |
| Write | `Writer` | `write()` | Implemented; mock contract checked |
| Rewrite | `Rewriter` | `rewrite()` | Implemented; mock contract checked |
| Proofread | `Proofreader` | `proofread()` | Implemented; mock contract checked |

### Capability semantics

- `available`: browser reports that the requested API configuration is ready.
- `downloadable`: a model may need to be downloaded; this is not treated as ready unless the caller explicitly opts in through AIEngine policy.
- `downloading`: setup is in progress and execution is not treated as ready.
- `unavailable`: the API exists but the requested configuration cannot run on this device.
- `unsupported`: the browser does not expose the API.
- `unknown`: the API exists but availability cannot be confirmed, or the browser availability check failed.

The presence of a global API alone is not proof that a model is ready. Capability checks must not initiate downloads. CI uses injected mock browser runtimes and must not download model weights or invoke paid inference.

### Browser compatibility and release checks

| Environment | Verification target | Current evidence |
|---|---|---|
| Chromium with supported built-in AI flags/runtime | API presence, availability state, create/session/method contract | Mock contract tests only; real-device verification pending |
| Chromium without built-in AI support | APIs report unsupported without attempting model creation | Mock absence test |
| Safari on iOS | Graceful unsupported state; no browser crash or remote fallback implied | Real-device verification pending |
| Other browsers | Unknown/unsupported capability remains explicit; no false-ready state | Mock capability-state tests |

The adapter currently checks cancellation before session creation and after browser API completion. Browser APIs that do not accept an AbortSignal cannot be force-cancelled mid-operation by this adapter; callers still receive an aborted result when control returns. This limitation must remain visible rather than promising hard cancellation.

### P3 acceptance criteria

1. All seven task-to-API and task-to-method mappings pass mock contract tests.
2. Unknown, unavailable, downloadable and unsupported states remain distinct.
3. Concurrent requests with identical task/options reuse one session.
4. Empty and oversized input is rejected before model creation.
5. Session disposal releases the underlying browser session when its API exposes `destroy()` or `close()`.
6. Chromium and Safari iOS real-device checks are recorded separately from mock CI evidence.
