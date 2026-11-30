# OPECLAX.AI Wiki

> The contributor and operator handbook for the OPECLAX.AI developer platform.

This Wiki is maintained in the repository so that documentation changes are reviewed, versioned and released with the code. It is the canonical project handbook; the product-facing documentation catalogue remains in the application under `/docs`.

## Start here

- [Project overview](00-overview.md) — product scope, status vocabulary and system boundaries.
- [Quick start](01-quick-start.md) — prerequisites, local setup and safe development workflow.
- [Architecture](02-architecture.md) — application, runtime, data and request flow.
- [Platform workstreams](03-platform-workstreams.md) — all ten delivery areas and acceptance gates.
- [AIEngine and runtime](04-ai-engine.md) — task lifecycle, sessions, capabilities and fallback.
- [Provider Registry and Browser AI](05-providers-browser-ai.md) — provider states and seven browser APIs.
- [Unified AI Gateway](06-unified-ai-gateway.md) — remote providers, Fusion, authentication and safety.
- [Developer identity and security](07-identity-security.md) — sessions, API keys, scopes and threat boundaries.
- [Cloudflare Preview operations](08-cloudflare-preview.md) — build, deployment and read-only verification.
- [QA and troubleshooting](09-qa-troubleshooting.md) — CI, browser matrix, known blockers and diagnosis.
- [Contributing and glossary](10-contributing-glossary.md) — change process and shared terminology.

## Documentation map

| Surface | Purpose | Source of truth |
|---|---|---|
| Application Docs | End-user API and product documentation | App routes and document catalogue |
| OpenAPI | Machine-readable HTTP contract | `openapi/opeclax.v1.yaml` |
| Repository Wiki | Architecture, development, operations and contribution handbook | `wiki/*.md` |
| Delivery plan | Ten-workstream execution contract | `docs/opeclax-10-workstreams.md` |
| Preview matrix | Route-level verification contract | `docs/preview-verification-matrix.md` |

## Status labels used in this Wiki

- **Implemented** — code exists in the repository.
- **Build-verified** — a named CI or Preview build completed successfully.
- **Mock-tested** — contract tests use deterministic mocks; this is not real provider inference.
- **Pending verification** — a live route, browser, external provider or account-level condition has not been verified.
- **Not in scope** — intentionally excluded from the current delivery.

A feature is not production-ready merely because it is implemented or build-verified. Use commit-specific evidence and the acceptance gates in each workstream.

## Release and safety boundaries

The current project delivery is Preview-first. Do not perform Production deployment, DNS/custom-domain changes, D1 migrations, secret rotation or PR merges as part of ordinary development. These require a separate, explicit release decision and their own verification plan.

Never put credentials, API keys, cookies, personal data or provider secrets in Wiki pages, issues, screenshots or logs.
