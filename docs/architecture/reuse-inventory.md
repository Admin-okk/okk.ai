# Legacy OPECLAX Reuse Inventory

**Audit date:** 2026-11-30  
**Source:** [ocodejs-ide/README-OPECLAX.AI](https://github.com/ocodejs-ide/README-OPECLAX.AI)  
**Destination:** [zskbot/OPECLAX.AI](https://github.com/zskbot/OPECLAX.AI)

## Repository comparison

A recursive Git tree comparison of both repositories' `main` branches found:

| Measure | Result |
|---|---:|
| Source tracked files (blob entries) | 211 |
| Destination tracked files (blob entries) | 212 |
| Shared paths with identical blob SHA | 211 |
| Shared paths with different content | 0 |
| Destination-only files | 1 |

The destination-only file at the time of comparison was:

- `docs/content/organizations/managing-organization-settings/renaming-an-organization.md`

**Decision:** the current OPECLAX repository already contains every tracked source file from the legacy repository byte-for-byte at the compared revisions. Do not copy the legacy repository wholesale or create duplicate module trees. Continue development in `zskbot/OPECLAX.AI` as the single source of truth.

## Module disposition

| Module / area | Disposition | Required treatment |
|---|---|---|
| AIEngine and model routing | REUSE | Keep the existing runtime boundary; add provider health and deterministic fallback tests as separate work. |
| Provider Registry | REUSE | Keep provider metadata and capability declarations; validate adapter contracts. |
| Browser AI Adapters | REUSE | Keep adapters; test browser capability detection and failure modes without downloading models. |
| Unified AI Gateway | REUSE / REFACTOR | Preserve the API boundary; enforce authorization, quotas, and provider policy at the gateway. |
| ReplitLM integration | REFACTOR | Require `ai:execute` for API-key callers before any inference request. |
| Code Agent repository/tree access | REFACTOR | Do not attach a shared server-side GitHub token to caller-selected repositories. The current routes use unauthenticated GitHub public API access, which cannot read private repositories. |
| API key lifecycle | REFACTOR | Preserve hashed key storage and least-privilege scopes; add exact-scope checks to every protected integration endpoint. |
| Dashboard and developer portal | REUSE | Continue from the current OPECLAX UI; avoid importing a second app shell. |
| Cloudflare Workers / OpenNext / D1 | REUSE | Keep the current Preview-first deployment configuration; do not migrate databases as part of reuse. |
| Legacy Pages / duplicate CI workflows | REPLACE selectively | Consolidate only after checking active deployment ownership and branch workflows; do not delete workflows blindly. |
| Legacy docs and brand artifacts | REVIEW | Reuse accurate technical material; verify provenance and licensing before copying large third-party reference documents. |

## Security changes in this integration

1. ReplitLM completion now distinguishes a valid key without `ai:execute` (403) from missing/invalid authentication (401).
2. The scope check is centralized in `lib/keys.ts` and covered by unit tests.
3. Code Agent repository and tree routes no longer send `GITHUB_TOKEN` from server environment to GitHub for caller-selected repositories. Private repository access must be implemented later through a user-authorized OAuth or GitHub App installation flow, not a shared token.
4. Public repository paths continue to be filtered by the existing protected-file/path rules.

## Verification boundary

This change is staged on the existing Draft foundation PR branch. Re-run the test suite, Next.js build, OpenNext Cloudflare build, and Preview smoke checks after the commit. A successful earlier Preview does not verify this new commit. No production deployment, DNS change, D1 migration, secret change, or PR merge is authorized by this work.


## Preview API smoke-check findings (2026-11-30)

- Cloudflare Preview deployment #14 was deployed from commit `91395e0` at `https://e8002a01-opeclax.huynhthuongg2505-f9b.workers.dev`.
- The deployment's `APP_ORIGIN` value points to a different, older Preview hostname. Since authentication and AI POST routes use `sameOrigin()`, this would reject valid browser requests from the active Preview with HTTP 403.
- `lib/origin.ts` now accepts the request's actual origin and retains the configured canonical origin as an additional allowlisted origin. A foreign origin is still rejected. This fix is covered by dedicated unit tests.
- Cloudflare Access protects the Preview host. Unauthenticated browser-rendering checks were redirected to the Access login page before reaching application routes. Access policies were inspected read-only and left unchanged.
- The deployed Worker metadata exposes `OPENAI_API_KEY_SECRET`, while the AI Gateway currently reads `OPENAI_API_KEY` and requires `OPCLAX_AI_ENABLED=true`. The flag is not present in the deployment metadata, so remote AI execution remains intentionally disabled; no provider request or paid inference was triggered.
- The deployed Worker metadata does not show `REPLITLM_INFERENCE_URL` or `REPLITLM_INFERENCE_TOKEN`. ReplitLM completion therefore cannot run on this deployment until its approved Preview-only inference configuration is supplied.
- Direct authenticated API and inference tests remain pending because this environment has no Cloudflare Access browser session or authorized application session/API key. Do not weaken Access to bypass this limitation.
