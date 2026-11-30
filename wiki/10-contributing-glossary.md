# Contributing and glossary

## Contribution rules

- Keep changes scoped and reviewable.
- Add regression tests for behavior changes.
- Update OpenAPI when HTTP contracts change.
- Update the relevant Wiki page when architecture, setup, security or operations change.
- Keep Preview and Production boundaries explicit.
- Do not commit secrets, local environment files, model weights or generated credentials.
- Never claim a test ran unless its output is available for the exact commit.
- Prefer Draft PRs while acceptance evidence is incomplete.

## Pull request checklist

- [ ] Scope and affected workstream are clear.
- [ ] Tests cover the behavior and failure paths.
- [ ] Lint and TypeScript checks pass.
- [ ] Prisma validation and builds pass where applicable.
- [ ] OpenAPI and Wiki are updated.
- [ ] No secret, credential or personal data is included.
- [ ] Preview evidence is tied to the exact commit.
- [ ] HTTP and real-browser checks are separately recorded.
- [ ] No Production, DNS, D1 migration or secret changes are hidden in the diff.

## Glossary

| Term | Meaning |
|---|---|
| AIEngine | Provider-neutral task orchestration and session lifecycle |
| Adapter | Normalizes a specific browser or remote provider API |
| Capability | A task/runtime feature a provider can execute |
| D1 | Cloudflare's SQLite-based serverless database |
| Fallback | Controlled switch to an eligible secondary provider after a retryable failure |
| Fusion | Multi-provider orchestration/aggregation mode |
| OpenNext | Adapter/build layer that runs Next.js on supported serverless runtimes |
| Preview | Isolated non-Production environment for build and runtime verification |
| Provider Registry | Inventory and capability-state source for providers |
| Workstream | Independently tracked delivery area with its own acceptance gate |

## Documentation ownership

- Architecture and runtime behavior: [Architecture](02-architecture.md).
- AI contracts: [AIEngine](04-ai-engine.md), [Browser AI](05-providers-browser-ai.md) and [Gateway](06-unified-ai-gateway.md).
- Identity/security: [Identity and security](07-identity-security.md).
- Deployment/verification: [Cloudflare Preview](08-cloudflare-preview.md) and [QA](09-qa-troubleshooting.md).
- Current delivery status: [Ten-workstream plan](../docs/opeclax-10-workstreams.md).
