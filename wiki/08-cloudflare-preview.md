# Cloudflare Preview operations

## Environment policy

This project uses Cloudflare Workers with OpenNext. The Preview environment is isolated from Production. A successful build means artifacts were produced and the configured Preview deployment step completed; it does not prove that every HTTP route is healthy.

## Safe Preview workflow

1. Review the branch and exact commit SHA.
2. Inspect the Cloudflare Workers Builds log for the matching commit.
3. Confirm Prisma validation, lint, typecheck, tests, Next.js build and OpenNext build.
4. Confirm the Preview deployment URL and build ID.
5. Run the read-only route matrix.
6. Record exact HTTP status, response type and timestamp.
7. Do not infer route success from build success.

## Required read-only routes

| Route | Expected unauthenticated behavior |
|---|---|
| `/` | Home HTML; no legacy-domain redirect |
| `/dashboard` | Dashboard page or documented public Preview state |
| `/docs` | Documentation catalogue |
| `/api/health` | Non-sensitive dependency status |
| `/api/ai/gateway` | Provider readiness metadata only |
| `/api/auth/me` | 401 without a session |
| `/api/keys` | 401 without a session |
| `POST /api/v1/echo` | 401 without an authorized bearer key |

See [the full verification matrix](../docs/preview-verification-matrix.md).

## Forbidden in routine Preview verification

- D1 migrations or data mutation.
- Production deploy, traffic routing or custom domains.
- DNS changes.
- Secret creation, rotation or disclosure.
- Real account registration or API-key creation in the public Preview environment.
- Paid AI inference or model downloads.

## D1 caution

D1 is SQLite-based and does not provide PostgreSQL-identical transaction semantics. The presence of a migration file does not authorize applying it. Treat migration execution as a separately reviewed operation with an explicit target database and backup/rollback plan.
