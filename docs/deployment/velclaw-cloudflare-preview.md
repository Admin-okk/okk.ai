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
