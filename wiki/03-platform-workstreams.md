# Ten platform workstreams

The platform is delivered as ten coordinated workstreams. Each workstream has implementation, test and acceptance evidence. The existence of a route or UI does not close its acceptance gate.

| # | Workstream | Responsibility | Acceptance focus |
|---:|---|---|---|
| 01 | Core Platform | Home, Dashboard, Docs, navigation | Responsive route behavior; loading, empty, error and authenticated states |
| 02 | AIEngine | Task orchestration, sessions, runtime | Lifecycle, cancellation, bounded sessions and deterministic fallback |
| 03 | Provider Registry | Provider inventory and capability state | Correct available/downloadable/downloading/unavailable/unsupported/unknown semantics |
| 04 | Browser AI Adapters | Seven browser APIs | Mock contracts plus real Chromium and Safari iOS compatibility matrix |
| 05 | Unified AI Gateway | OpenAI, Claude, Codex and Fusion routing | Opt-in remote inference, timeout, limits, safe errors and provider isolation |
| 06 | Developer Identity | Login, sessions, API keys and scopes | Ownership, least privilege, expiry, revocation and abuse tests |
| 07 | Cloud Infrastructure | Workers, D1 and Preview | Isolated Preview build and read-only route checks |
| 08 | Security & Observability | Rate limits, audit, request identity and monitoring | Abuse-path tests, privacy-safe logs and non-sensitive health output |
| 09 | Docs & Integration Hub | OpenAPI, Ask OPECLAX, 21st Labs and SDK | Contract accuracy and clear distinction between live integrations and references |
| 10 | QA, CI/CD & Release | GitHub, GitLab, browser and security checks | Reliable runner, full gates, browser evidence and protected release process |

## Cross-workstream lanes

- Product: 01 + 09.
- AI runtime: 02 + 03 + 04 + 05.
- Identity and security: 06 + 08.
- Infrastructure and quality: 07 + 10.

Shared files and Preview builds must be serialized to prevent lost updates and misleading evidence.

## Shared release gate

A release candidate must have evidence tied to the same commit for:

- Prisma validation, ESLint and TypeScript.
- Unit and security regression tests.
- Next.js and OpenNext builds.
- Cloudflare Preview deployment.
- HTTP smoke tests for Home, Dashboard, Docs, health, gateway and auth/key routes.
- Real Chromium and Safari iOS checks, recorded independently from mock tests.
- Active main-branch protection and required review/checks.

## Evidence

The canonical, continuously updated ledger is [docs/opeclax-10-workstreams.md](../docs/opeclax-10-workstreams.md). Use that ledger rather than copying old status into this Wiki.
