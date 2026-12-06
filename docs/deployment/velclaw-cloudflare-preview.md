# VELCLAW Control Plane — Preview deployment handoff

Date: 2026-12-06
Repository: zskbot/OPECLAX.AI
Branch: feat/opeclax-cloudflare-preview
Control plane repository: https://github.com/Velclaw/VELCLAW

## Deployment ownership

VELCLAW is the control plane for GitHub repository selection, build orchestration, deployment status, logs and audit metadata. OPECLAX remains an independent application repository. Cloudflare Workers/OpenNext is the Preview runtime.

## Current application baseline

- Main baseline at branch creation: `b5e58572bc8cf27c2e5a801331b0d6191b32989d`.
- Next.js 15.5.29 / React 19.1.1.
- OpenNext Cloudflare 1.20.19.
- Wrangler 4.169.0.
- Build sequence: `npm ci`, `npm run db:validate`, `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, `npm run cf:build`.
- Existing `wrangler.jsonc` has Worker name `okk`. It is not approved as the OPECLAX Preview target.
- Existing Preview D1 bindings are configuration references only. No migration is authorized.

## Preview deployment contract

The dedicated integration deployment must use:
- Unique Worker name: `opeclax-velclaw-preview`.
- Branch: `feat/opeclax-cloudflare-preview`.
- Commit: the exact GitHub Actions head SHA.
- Environment: Preview only.
- No custom domain; use the generated Workers Preview URL.
- No Production deploy command or trigger.
- No D1 migration or data writes.
- No secrets committed to the repository.

The exact Worker config and Cloudflare Workers Builds connection must be reviewed before deployment. Existing `opeclax`, `opeclax-preview`, `okk`, and PR Preview Workers must remain untouched.

## Required smoke tests

- `GET /` — HTML response.
- `GET /api/health` — health response without secret values.
- `GET /api/auth/me` — expected unauthenticated response.
- `GET /api/keys` — expected unauthorized response.
- Record HTTP status, response content type, commit SHA, Worker deployment/build ID and timestamp.

## Not authorized

Production deployment, DNS/custom-domain changes, secret changes, database migrations, account creation, API-key creation, and PR merge.

## Provisioned isolated resources

- Cloudflare D1 database: `opeclax-velclaw-preview-db`
- D1 UUID: `bca1984c-f498-40d3-8916-375aba4f81b2`
- Region: APAC; read replication disabled; zero tables at creation.
- Dedicated Worker: `opeclax-velclaw-preview`
- Worker tag: `3c855c5f4a3c4926978d208d7df4bce2`
- Worker currently serves a bootstrap-pending 503 response, not the OPECLAX application.
- Its workers.dev subdomain and Preview URLs are enabled; no custom domain or DNS record was added.
- Worker has a D1 binding named `DB` pointing only to the new Preview database.
- Cloudflare Workers Builds repository connection: `f292671a-7ea3-460a-bf1c-e1b8336eca33`.

## Repository configuration changes

- Added `wrangler.velclaw-preview.jsonc` with the dedicated Worker name and D1 binding.
- Added `cf:build:velclaw-preview`, `cf:deploy:velclaw-preview`, and `cf:dry-run:velclaw-preview` npm scripts.
- CI now includes a Wrangler dry-run against the dedicated Preview config after the OpenNext build.
- The existing `wrangler.jsonc` and its Worker name `okk` remain unchanged.
- No D1 migrations were executed.

## Remaining deployment gates

- The dedicated Workers Builds build token is not yet available. Existing build tokens belong to other projects and will not be reused.
- The connected Cloudflare OAuth session cannot create API tokens because it lacks API Tokens Read/Write scope. A dedicated least-privilege API/build token must be created in Cloudflare Dashboard before the Workers Builds configuration can be registered.
- CI runs on the latest OPECLAX integration commit currently report failure. GitHub returns no job steps and the logs endpoint returns `BlobNotFound`; the failure cause is therefore unverified.
- The bootstrap Worker is not the application Preview. No application build, application HTTP smoke test, or production deployment has been completed.
- Because the D1 database is empty and no runtime secrets are configured, `/api/health` is expected to remain degraded until the approved schema and runtime configuration are supplied.
