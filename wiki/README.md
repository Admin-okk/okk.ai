# OPECLAX.AI Wiki

> The versioned contributor, architecture and operations handbook for the OPECLAX.AI developer platform.

**Canonical entry point:** use this page to navigate the repository Wiki. The handbook lives in `wiki/`, is reviewed through pull requests and ships with the exact source revision it describes. It is not a separate GitHub Wiki repository or tab.

- [Project overview](00-overview.md) — scope, product surfaces and system boundaries.
- [Quick start](01-quick-start.md) — prerequisites, local setup and safe workflow.
- [Architecture](02-architecture.md) — application, runtime, data and request flow.
- [Platform workstreams](03-platform-workstreams.md) — ten delivery areas and shared acceptance gates.
- [AIEngine and runtime](04-ai-engine.md) — task lifecycle, sessions, capabilities and fallback.
- [Provider Registry and Browser AI](05-providers-browser-ai.md) — provider states and seven browser APIs.
- [Unified AI Gateway](06-unified-ai-gateway.md) — remote providers, Fusion, authentication and safety.
- [Developer identity and security](07-identity-security.md) — sessions, API keys, scopes and threat boundaries.
- [Cloudflare Preview operations](08-cloudflare-preview.md) — build, deployment and read-only verification.
- [QA and troubleshooting](09-qa-troubleshooting.md) — CI, browser matrix, known blockers and diagnosis.
- [Contributing and glossary](10-contributing-glossary.md) — contribution checklist and shared terminology.
- [Documentation governance](11-documentation-governance.md) — ownership, review rules, versioning and link validation.
- [Wiki changelog](CHANGELOG.md) — changes to the handbook by repository revision.

## Documentation map

| Surface | Purpose | Source of truth |
|---|---|---|
| Application Docs | Product and API documentation for users | Application routes and document catalogue |
| OpenAPI | Machine-readable HTTP contract | `openapi/opeclax.v1.yaml` |
| Repository Wiki | Architecture, development, operations and contribution handbook | `wiki/*.md` |
| Delivery plan | Ten-workstream execution contract | `docs/opeclax-10-workstreams.md` |
| Preview matrix | Route-level verification contract | `docs/preview-verification-matrix.md` |

## Status vocabulary

- **Implemented** — code exists in the repository.
- **Build-verified** — a named build completed successfully for a specific commit.
- **Mock-tested** — deterministic mock contracts passed; this is not live provider inference or real-browser evidence.
- **Pending verification** — a live route, browser, external provider or account-level condition has not been verified.
- **Not in scope** — intentionally excluded from the current delivery.

A feature is not production-ready merely because it is implemented or build-verified. Use commit-specific evidence from the delivery plan and Preview matrix.

## Release and safety boundaries

The current delivery is Preview-first. Do not perform Production deployment, DNS/custom-domain changes, D1 migrations, secret rotation or PR merges as part of ordinary development. These require a separate explicit release decision and their own verification plan.

Never put credentials, API keys, cookies, personal data or provider secrets in Wiki pages, issues, screenshots or logs.

## Maintenance

When code changes alter behavior, update the relevant Wiki page in the same pull request. Follow [documentation governance](11-documentation-governance.md), run `npm run wiki:check`, and add a concise entry to the [Wiki changelog](CHANGELOG.md).
