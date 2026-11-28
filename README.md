# OKK — API Documentation & Developer Platform

Open-source developer portal with versioned API documentation, developer accounts, API key lifecycle, usage metering, a protected documentation editor, and an authenticated sandbox API.

- Repository: https://github.com/zskbot/okk
- Static review: root `index.html` (GitHub Pages)
- Full application: Next.js 15 App Router on Cloudflare Workers via OpenNext
- Database: dedicated Cloudflare D1 database for Preview
- API contract: [OpenAPI 3.1](openapi/okk.v1.yaml)
- License: CC0-1.0

## Platform architecture

```mermaid
flowchart TB
  V[Visitor] --> UI[Next.js Developer Portal]
  D[Developer] --> UI
  A[Administrator] --> UI
  UI --> API[Next.js Route Handlers]
  API --> AUTH[Session / Identity]
  API --> KEYS[API Key Lifecycle]
  API --> DOCS[Documentation Engine]
  API --> METER[Usage + Rate Limits]
  AUTH --> D1[(Cloudflare D1)]
  KEYS --> D1
  DOCS --> D1
  METER --> D1
  API --> ECHO[Authenticated Echo API]
  UI --> TERM[Safe Browser Terminal]
```

### Implemented modules

| Module | Status |
|---|---|
| Public docs catalogue and Markdown detail | Implemented |
| Developer registration and login | Implemented |
| HTTP-only signed sessions | Implemented |
| API key create/list/revoke, raw key shown once | Implemented |
| HMAC-SHA256 API key fingerprints | Implemented |
| Scope-protected `POST /api/v1/echo` | Implemented |
| Per-minute rate limiting | Implemented |
| Usage metrics and audit events | Implemented |
| Admin-only docs/category APIs and editor | Implemented |
| Health endpoint | Implemented |
| Interactive Terminal | Browser-only simulator; no server shell |
| OAuth/OIDC, email verification and password recovery | Not yet implemented |
| Billing, webhooks and generic reverse-proxy gateway | Not yet implemented |

## Cloudflare runtime

The full app runs on Cloudflare Workers using the OpenNext adapter. GitHub Pages remains a static review surface only; it cannot execute Next.js server routes, authentication or database queries.

- Worker name: `okk-preview-preview`
- D1 binding: `DB`
- D1 database: `okk-preview`
- D1 region: APAC
- No custom domain, DNS route or Production deployment is configured.
- Wrangler's `preview` environment is the only deployment target in the provided scripts.

The D1 database adapter uses Prisma ORM 6.19.0. Prisma's D1 adapter is currently Preview, and D1 does not provide the same transaction guarantees as PostgreSQL. The application avoids Prisma interactive transactions; critical write flows must be re-evaluated before production use.

## Terminal security model

The `/terminal` page is a browser-side educational simulator. It accepts a small allowlist of sample commands and never forwards command text to a server. It does not spawn processes, run npm scripts, access device files, read repository contents, or modify GitHub.

A real terminal is a separate security-sensitive feature. It must use an authenticated isolated container service with per-session authorization, CPU/memory/disk/time quotas, outbound network policy, secret isolation and audit logging. It is not enabled by this Preview change.

## Local development

Requirements: Node.js 22.12+, npm.

```bash
npm install
cp .env.example .env
npm run db:validate
npm run dev
```

The Next.js development server is initialized with the OpenNext Cloudflare dev context. For a closer Workers-runtime check:

```bash
npm run cf:build
npm run cf:preview
```

## D1 migrations

The schema is represented by the Prisma model and the Wrangler migration at `migrations/0001_initial.sql`.

Apply only to the dedicated Preview database:

```bash
npm run db:migrate:preview
```

Never use `prisma migrate deploy` or a PostgreSQL migration against D1. D1 schema changes are versioned through Wrangler migrations.

## Preview deployment

```bash
npm run cf:deploy:preview
```

This deploy script explicitly targets Wrangler's `preview` environment. It does not configure a custom domain or production route. Cloudflare authentication must be provided by the deployment runner; do not commit API tokens or local `.dev.vars`.

Required Worker secrets:

- `AUTH_SECRET`: independent random value, at least 32 bytes.
- `API_KEY_PEPPER`: a different random value, at least 32 bytes.
- `APP_ORIGIN`: the verified Preview origin.

Do not put secrets in Git, source code, build artifacts or chat messages. Add them through Cloudflare's encrypted Worker secret interface.

## API routes

| Method | Path | Access |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/auth/register` | Public, rate limited |
| POST | `/api/auth/login` | Public, rate limited |
| POST | `/api/auth/logout` | Same-origin |
| GET | `/api/auth/me` | Session |
| GET / POST | `/api/keys` | Session |
| DELETE | `/api/keys/:id` | Owner session |
| GET | `/api/usage` | Session |
| GET | `/api/docs` | Public |
| POST | `/api/docs` | Admin session |
| GET | `/api/docs/:slug` | Public |
| PATCH / DELETE | `/api/docs/:slug` | Admin session |
| GET / POST | `/api/admin/categories` | Admin session |
| POST | `/api/v1/echo` | API key with `echo:write` scope |

## Security and launch boundaries

- Passwords are bcrypt hashes; raw passwords are never persisted.
- Sessions use signed HTTP-only, SameSite=Lax cookies.
- Authorization role is reloaded from the database.
- API key material is random and only shown once; stored fingerprints use HMAC-SHA256 and a separate pepper.
- Revocation and expiry are checked on each API call.
- Mutating browser endpoints validate same-origin requests.
- Admin operations emit audit events.
- Security headers disable framing and MIME sniffing.

Before Production: add email verification/recovery, MFA or OIDC for administrators, stronger abuse controls, integration tests in workerd, backup/restore procedures, observability alerts and an independent security review.

## Repository layout

```text
app/                  Next.js App Router, pages and route handlers
app/terminal/         Safe browser-side terminal simulator
lib/db.ts             Cloudflare D1 + Prisma adapter
lib/security.ts       Sessions, API keys, rate limits and audit
prisma/schema.prisma  SQLite-compatible Prisma data model
migrations/           Wrangler D1 SQL migrations
openapi/              OpenAPI 3.1 contract
public/               Static API contract
tests/                Security utility tests
wrangler.jsonc        Preview-only Worker and D1 binding
index.html            Static GitHub Pages review surface
```

## Platform workstreams and 21st Labs

- Six-workstream delivery tracker: `/platform` and `docs/implementation-roadmap-1-6.md`.
- 21st Labs integration directory: `/integrations/21st-labs` and `docs/21st-labs-integration.md`.
- The integration directory covers 1Code, 21st.dev, 21st MCP (formerly Magic MCP), the 21st Agent SDK and Agent Elements.
- These are integration references and safety contracts, not claims that external credentials or hosted runtimes are connected.
- 1Code's GitHub repository is archived; 21st MCP requires a fresh user-owned API key; Agent Elements requires a Tailwind v4 compatibility review before installation.


## Release policy

All changes remain on the feature branch and the pull request remains Draft until CI, Workers-runtime preview, D1 migrations, health, registration/login, API key lifecycle and the sample API have been verified. Production, DNS and PR merge are separate explicit release decisions.

## Contributing and security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a Pull Request.
- Review [SECURITY.md](SECURITY.md) for responsible vulnerability disclosure. Do not publish exploitable security details in public Issues.
- Use the [bug report](.github/ISSUE_TEMPLATE/bug_report.yml) or [feature request](.github/ISSUE_TEMPLATE/feature_request.yml) forms for project feedback.
- Pull Requests use the checklist in [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md).

