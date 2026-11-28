# OKK — API Documentation & Developer Platform

> Open-source developer portal: versioned API documentation, developer accounts, API key lifecycle, usage metering, a protected documentation editor, and an authenticated sandbox API.

[![CI](https://github.com/zskbot/okk/actions/workflows/ci.yml/badge.svg)](https://github.com/zskbot/okk/actions/workflows/ci.yml)
[![License: CC0-1.0](https://img.shields.io/badge/License-CC0--1.0-lightgrey.svg)](LICENSE)

- **Repository:** https://github.com/zskbot/okk
- **Static review:** `index.html` (GitHub Pages)
- **Application:** Next.js App Router (requires Node.js runtime)
- **API contract:** [OpenAPI 3.1](openapi/okk.v1.yaml)
- **Status:** Foundation implementation — configure infrastructure and complete staging verification before production use.

## 1. Product scope

OKK separates public documentation from authenticated developer operations.

| Module | Implemented in this foundation | Notes |
|---|---|---|
| Public docs catalogue | Yes | Published pages read from PostgreSQL |
| Documentation detail | Yes | Markdown rendered without raw HTML execution |
| Admin content API/editor | Yes | Admin-only create, update, publish and archive |
| Developer accounts | Yes | Email/password, bcrypt hash, signed HTTP-only session |
| API key manager | Yes | Generate, list, revoke; raw key shown once |
| API gateway example | Yes | Authenticated `POST /api/v1/echo` |
| Rate limiting | Yes | Database-backed per-minute buckets |
| Usage metrics | Yes | Request count, success rate and average latency |
| Audit trail | Yes | Account, API key and documentation changes |
| Health endpoint | Yes | Database and required secret configuration checks |
| OpenAPI contract | Initial | One sandbox endpoint; extend as routes are added |
| GitHub / Google OAuth | Not yet | Environment placeholders only; provider flow not enabled |
| Billing / subscriptions | Not yet | No payment processing or paid plans implemented |
| Email verification / recovery | Not yet | Required before broad public launch |
| Full API gateway proxy | Not yet | Echo is a controlled vertical-slice endpoint, not a generic proxy |

The static GitHub Pages entry is only a documentation/review surface. **GitHub Pages cannot run Next.js server routes, Prisma, authentication, database queries or webhooks.** Host the application on a Node.js-compatible platform and point it at PostgreSQL.

## 2. Architecture

```mermaid
flowchart TB
  VISITOR[Public visitor] --> DOCS[OKK Docs UI]
  DEV[Developer] --> DASH[Developer Dashboard]
  ADMIN[Administrator] --> CMS[Admin Portal]
  DOCS --> DOCAPI[Documentation API]
  DASH --> AUTH[Session / Identity]
  DASH --> KEYAPI[API Key Management]
  CMS --> ADMINAPI[Admin Documentation API]
  KEYAPI --> DB[(PostgreSQL)]
  AUTH --> DB
  DOCAPI --> DB
  ADMINAPI --> DB
  CLIENT[API Client] --> GW[API Route / Gateway]
  GW --> KEYVERIFY[HMAC API Key Verification]
  KEYVERIFY --> LIMIT[Atomic per-minute bucket]
  LIMIT --> ECHO[Sandbox Echo Service]
  ECHO --> USAGE[Usage Events]
  USAGE --> DB
  AUTH --> AUDIT[Audit Events]
  ADMINAPI --> AUDIT
```

### Runtime stack

- Next.js 15 App Router + React 19 + TypeScript.
- PostgreSQL with Prisma ORM and checked-in SQL migration.
- Zod request validation.
- bcryptjs password hashing.
- jose HS256 signed sessions in HTTP-only, SameSite=Lax cookies.
- HMAC-SHA256 API key fingerprints using a separate pepper.
- Database-backed rate-limit counters and audit/usage records.
- OpenAPI 3.1 YAML contract.
- GitHub Actions validation workflow.
- Static root `index.html` remains independent from the application runtime.

## 3. Repository structure

```text
okk/
├── app/
│   ├── admin/                 # Protected documentation editor UI
│   ├── dashboard/             # Developer account and API key UI
│   ├── docs/                  # Published docs catalogue and detail
│   ├── playground/            # Same-origin sandbox client
│   └── api/
│       ├── auth/               # Register, login, logout, current user
│       ├── admin/categories/   # Admin-only category management
│       ├── docs/               # Public read / admin write
│       ├── health/             # Runtime readiness checks
│       ├── keys/               # API key create/list/revoke
│       ├── usage/              # Developer usage metrics
│       └── v1/echo/             # Authenticated sample endpoint
├── lib/
│   ├── db.ts                   # Prisma singleton
│   └── security.ts             # Sessions, key hashing, origin, rate limits
├── prisma/
│   ├── migrations/             # PostgreSQL migration history
│   ├── schema.prisma
│   └── seed.ts
├── openapi/okk.v1.yaml
├── public/openapi.yaml
├── tests/security.test.ts
├── .github/workflows/ci.yml
├── index.html                  # GitHub Pages static preview
└── README.md
```

## 4. Run locally

### Requirements

- Node.js 20.9 or newer.
- npm.
- PostgreSQL 14+ (local Docker or managed PostgreSQL).
- A terminal capable of setting environment variables.

### Install

```bash
git clone https://github.com/zskbot/okk.git
cd okk
npm install
cp .env.example .env
```

Generate two independent secrets. Do not reuse the same value:

```bash
openssl rand -base64 48
openssl rand -base64 48
```

Set the first output as `AUTH_SECRET`, the second as `API_KEY_PEPPER`, and set `DATABASE_URL` to your PostgreSQL connection string in `.env`.

### Database and application

```bash
npm run db:validate
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

### Bootstrap an administrator

Set both variables before running the seed command:

- `ADMIN_EMAIL`: the account email to promote.
- `ADMIN_INITIAL_PASSWORD`: a unique password of at least 16 characters, used only if the account does not exist yet.

Then run:

```bash
npm run db:seed
```

Public registration always creates the `DEVELOPER` role. The browser cannot assign itself administrator privileges. The seed operation is the explicit administrator bootstrap path.

### Verify

```bash
npm run db:validate
npm run typecheck
npm run lint
npm run test
npm run build
```

The CI workflow runs the same validation sequence. CI uses a placeholder database URL for schema validation/build; it does not connect to a real database or perform a production migration.

## 5. API reference

The machine-readable contract is [openapi/okk.v1.yaml](openapi/okk.v1.yaml) and is also copied to [public/openapi.yaml](public/openapi.yaml).

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Runtime/database readiness |
| POST | `/api/auth/register` | Public, rate limited | Create developer account |
| POST | `/api/auth/login` | Public, rate limited | Start session |
| POST | `/api/auth/logout` | Same-origin | Clear session cookie |
| GET | `/api/auth/me` | Session | Current account |
| GET / POST | `/api/keys` | Session | List/create API keys |
| DELETE | `/api/keys/:id` | Owner session | Revoke own key |
| GET | `/api/usage` | Session | Usage metrics |
| GET | `/api/docs` | Public | Published docs catalogue |
| POST | `/api/docs` | Admin session | Create/publish docs page |
| GET | `/api/docs/:slug` | Public | Read published docs page |
| PATCH / DELETE | `/api/docs/:slug` | Admin session | Update or archive docs page |
| GET / POST | `/api/admin/categories` | Admin session | List/create categories |
| POST | `/api/v1/echo` | API key | Authenticated sandbox example |

### Example API call

Create an API key in `/dashboard`. The full key is shown once and cannot be retrieved later.

```bash
curl -X POST http://localhost:3000/api/v1/echo \
  -H "Authorization: Bearer YOUR_OKK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello from OKK"}'
```

Successful response:

```json
{
  "data": {
    "echo": "Hello from OKK",
    "receivedAt": "2026-11-28T00:00:00.000Z"
  },
  "meta": {
    "requestId": "req_generated_id",
    "rateLimit": {
      "limit": 60,
      "remaining": 59,
      "resetAt": "2026-11-28T00:01:00.000Z"
    }
  }
}
```

The timestamp and request ID above are illustrative; real responses are generated at request time.

## 6. Security model and current boundaries

- Passwords are stored as bcrypt hashes; plaintext passwords are never persisted.
- Session cookies are HTTP-only, SameSite=Lax and Secure in production.
- Session role is reloaded from PostgreSQL for authorization decisions; role claims from an old token are not trusted.
- API keys use 256-bit random material and HMAC-SHA256 fingerprints with a separate server-side pepper. Raw keys are returned only at creation.
- Key revocation and expiry are checked on each authenticated API call.
- The example route enforces the `echo:write` scope and uses database-backed per-minute counters.
- Login and registration attempts are rate limited using a keyed IP fingerprint; raw IP values are not stored in the rate-limit bucket key.
- Admin writes verify the current database role and record audit events.
- Same-origin checks protect browser mutation endpoints.
- Security headers disable framing and MIME sniffing.

### Before a public production launch

1. Add email verification, password reset and account/session revocation.
2. Add MFA or an external OIDC provider for administrator accounts.
3. Add stronger bot protection and distributed abuse controls at the edge.
4. Define API key scopes per service and enforce every scope at each route.
5. Add request/response redaction, retention policies and privacy disclosures.
6. Add automated integration tests against an ephemeral PostgreSQL instance.
7. Review migration rollback, backups, restore drills and alerting.
8. Configure TLS, domain, environment secrets and trusted proxy behavior.
9. Complete an independent security review and penetration test.
10. Implement billing only after pricing, provider webhooks, idempotency and reconciliation are designed.

This repository is an implementation foundation, not a claim of security certification or production readiness.

## 7. Deployment topology

### Static documentation review — GitHub Pages

- Publish the root `index.html` from the repository root.
- GitHub Pages serves static HTML/CSS/JS only.
- The static preview must not contain credentials or call private database services.

Expected project URL (only after the Pages deployment completes):

`https://zskbot.github.io/okk/`

### Full application — Node.js hosting

Deploy the Next.js app to a Node.js-compatible host such as Vercel or another managed runtime. Configure:

- `DATABASE_URL`
- `AUTH_SECRET`
- `API_KEY_PEPPER`
- `APP_ORIGIN`
- Optional `ADMIN_EMAIL` and `ADMIN_INITIAL_PASSWORD` for a controlled bootstrap

Run `npm run db:migrate` as a reviewed release step, then `npm run db:seed` only when intentionally bootstrapping the initial category/admin. Do not run destructive schema reset commands against production.

The GitHub Pages static site and the Next.js application are separate deployment targets. No production domain, DNS, billing or paid service is configured by this repository change.

## 8. Development workflow

1. Work on a feature branch.
2. Keep API contract, implementation and tests in the same change.
3. Run typecheck, lint, tests and build.
4. Review the Preview deployment and database migration plan.
5. Merge only after review and successful CI.
6. Deploy production only through an explicit release decision.

## 9. License

The repository currently uses [CC0-1.0](LICENSE). Check third-party dependency and content licenses separately before redistribution.

---

**Next milestones:** OAuth/OIDC, email verification and recovery, API request analytics, OpenAPI-driven reference UI, webhook delivery, service health history, and full staging deployment.
