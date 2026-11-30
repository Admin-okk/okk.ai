# Cloudflare Preview verification matrix

Scope: `zskbot/OPECLAX.AI` feature branch only.

## Required checks

| Check | Request / action | Expected result | Safety |
|---|---|---|---|
| Home | `GET /` | HTML response, no redirect to legacy domain | Read-only |
| Dashboard | `GET /dashboard` | Public Preview demo; no account mutation | Read-only |
| Docs | `GET /docs` | Built-in catalogue renders even if D1 is unavailable | Read-only |
| Health | `GET /api/health` | JSON dependency status; 200 only when required dependencies are ready | Read-only |
| Gateway status | `GET /api/ai/gateway` | Provider readiness metadata only; no credential values | Read-only |
| Auth session | `GET /api/auth/me` | 401 without a session | Read-only |
| API keys | `GET /api/keys` | 401 without a session | Read-only |
| Protected API | `POST /api/v1/echo` without bearer key | 401 with request ID | Read-only negative test |

## Build gate

The feature Preview build command is:

```sh
npm test && npm run build && npm run cf:build
```

The command validates tests, Next.js and OpenNext output. It does not apply D1 migrations or publish a Production Worker.

## Not permitted in this verification

- No `wrangler d1 migrations apply`.
- No DNS or custom-domain edits.
- No Production deployment, route, traffic or secret changes.
- No real remote AI request and no model download.
- No real user registration or API-key creation in the public Preview demo.
- No assumption that a successful build proves route health; HTTP checks are separate evidence.

## Result recording

For every commit, record commit SHA, Preview build ID, build outcome, HTTP status for each route and timestamp. Mark checks as `not run` rather than infer success from a build badge.
