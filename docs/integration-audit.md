# OPECLAX.AI Modular Integration Audit

**Status:** Selective source integration in progress; validation pending.  
**Primary repository:** `zskbot/OPECLAX.AI`  
**Secondary repository:** `WebSandBox/OPECLAX.AI`  
**Integration branch:** `integration/unified-platform`  
**Base:** `main` at `3faf24e47d6c767c4788a546a7e3236ba6b589af`

## Safety boundary

- This branch is isolated from `main`.
- Source files are added selectively on this branch; no existing application files were overwritten except the branch CI workflow and global stylesheet.
- No pull request has been opened or merged.
- No Production deployment, DNS update, secret change, database migration, or infrastructure mutation has been performed.
- Existing external Preview projects remain independently owned and deployed.

## Five-source inventory (Vercel backend excluded)

| # | Supplied Preview URL | Verified source | Integration disposition |
|---|---|---|---|
| 1 | `https://feat-approval-gate-d1-0007.autobot-staging-preview.pages.dev/docs/#overview` | Cloudflare Pages project `autobot-staging-preview`; repository `WebSandBox/autobot`; configured Preview branch `feat/approval-gate-d1-0007` | Keep as an isolated AutoBot module/Preview target. Do not merge its Worker or D1 runtime into the OPECLAX Worker. |
| 2 | `https://feat-autobot-preview-http-sm.autobot-8wh.pages.dev/autobot/` | Cloudflare Pages project `autobot`; repository `WebSandBox/autobot`; configured Preview branch `feat/autobot-preview-http-smoke-0001` | Same AutoBot source repository as #1, but a distinct Pages project and route. Treat as one product with two Preview surfaces. |
| 3 | `https://zskbot.github.io/OPECLAX.AI/#/start/getting-started` | `zskbot/OPECLAX.AI`, `gh-pages` branch at `78fbd4b8c789a09b1530a5b06e27e1cf0487a1b0` | Existing static documentation/review surface. GitHub Pages cannot execute the Next.js API, auth, or database routes. Preserve as a static entry point. |
| 4 | `https://460bab74.zskbot-portfolio-pr50-preview.pages.dev/?utm_source=chatgpt.com` | Cloudflare Pages project `zskbot-portfolio-pr50-preview`; repository `zskbot/sandboxcode-docs`; Preview branch `feat/huynh-thuong-personal-homepage`; latest deployment commit `89accc1d6a4d00b0b673d6dc8be0fefbb4344bc6` | Treat as a separately deployed Showcase. The Pages project includes only `index.html`; do not import the entire repository (14,588 tree paths; repository size is very large). Extract only required homepage assets if code-level integration is later approved. |
| 5 | `https://opeclax-docs-draft--opeclax-ai.documentationai.com` | Documentation.AI project `OPECLAX.AI`; working branch `opeclax-docs-draft` at `343a403ad09afda55518b08bd57dbb5269c57861`; 32 pages listed | Keep the working docs branch independent. A Markdown/MDX mirror can be evaluated, but do not make two competing documentation sources of truth. |

## Repository comparison

The primary and secondary OPECLAX repositories are related but not identical.

| Measure | Primary A | Secondary B |
|---|---:|---:|
| Git tree paths | 472 | 554 |
| Blob/file entries | 296 | 342 |
| Files unique to that repository | 6 | 50 |
| Shared files with different blob content | - | 30 |

Primary-only capabilities that must be retained:
- Vercel integration page and styles.
- Vercel CLI skill documentation.
- A docs quickstart page, OPECLAX mark asset, and docs navigation test.

High-value secondary-only candidates for selective integration:
- Ecosystem registry UI, API route, and repository catalogue.
- Preview D1 configuration and migration guards.
- Preview runtime verification and end-to-end scripts.
- Release checklist, GitHub token setup, and OPECLAX operations skill.
- Additional docs content and reference material.

Do not copy all of B over A. Preserve primary-only functionality and cherry-pick audited files by module.

## Dependency and schema findings

- Both repositories use Next.js 15.5.29, React 19.1.1, OpenNext Cloudflare 1.20.19, and Prisma 6.19.0.
- Tailwind/PostCSS versions differ. A uses Tailwind `^4.3.5` and PostCSS `^8.5.6`; B uses Tailwind `4.3.3`, PostCSS `^8.5.34`, and an additional `@tailwindcss/node` dependency.
- Lockfiles differ (886 vs 885 package entries). Keep A's dependency baseline and reconcile the selected B modules; do not replace the lockfile wholesale.
- The Prisma models are materially the same, but A enables Prisma's `driverAdapters` preview feature while B does not.
- Both repositories contain `migrations/0001_initial.sql`; no migration was run during this audit.
- Wrangler D1 targets differ between default, Preview, and PR-specific configurations. Preserve explicit environment isolation and require a config guard before any future Preview build/deploy.

## AutoBot-specific finding

The AutoBot source is a separate Worker + static UI project with its own `wrangler.toml`, D1 bindings, worker code, and tests. Its `package.json` contains two `dependencies` keys; the later key overwrites the earlier one in common JSON parsers, and the lockfile root lists only `v0`. Fix and test that package manifest before treating AutoBot as a reusable workspace package.

## CI and deployment baseline

- The primary `main` commit has failed/cancelled workflow runs, including the main CI verification and OPECLAX lint/test/OpenNext build. Job log retrieval returned BlobNotFound, so the exact failure causes remain unverified.
- The main CI workflow uses `continue-on-error` for its individual checks and fails at a final summary step if any check failed.
- `opeclax.yml` is a sample Hello World workflow, not a meaningful application CI pipeline.
- Multiple GitHub Pages deployment workflows target `main`: `static.yml`, `jekyll-opeclax.yml`, and `jekyll-gh-pages.yml`. The repository tree has no root `Gemfile`, while the Jekyll workflows attempt a Jekyll build. This is a deployment conflict/risk to resolve on the integration branch only.
- `nextjs.yml`, `jekyll.yml`, and `okk.yml` are disabled notice workflows. No workflow was triggered by this audit.

## Proposed modular boundaries

1. **Platform:** retain the existing OPECLAX Next.js/OpenNext app, API, identity, key lifecycle, usage, OpenAPI, and existing Vercel integration.
2. **Ecosystem Registry:** selectively bring in B's registry page, API route, typed catalogue, and tests; document `GITHUB_READ_TOKEN` as optional configuration for private-repository reads.
3. **Preview tooling:** selectively bring in D1 target guards and runtime checks after reconciling the exact D1 environment mapping. No migrations or remote DB actions as part of source integration.
4. **AutoBot:** keep as a separate app/runtime boundary with its own Worker config, D1 binding, tests, and Preview deployment.
5. **Showcase:** extract only the homepage and required static assets from the portfolio Preview source; do not vendor the full documentation repository.
6. **Documentation:** keep Documentation.AI's draft branch as the current independent working docs source; evaluate a one-way MDX export/mirror later.

The central Preview Hub should be a lightweight launch/navigation surface with clearly labelled links to each independently hosted module. Do not assume iframe or reverse-proxy compatibility; CSP, cookies, authentication, CORS, and asset paths need separate verification.

## Integration progress (2026-12-06)

Selective integration is underway on `integration/unified-platform`.

Imported from `WebSandBox/OPECLAX.AI`:
- `app/ecosystem/page.tsx` — Ecosystem repository directory page.
- `app/api/ecosystem/repositories/route.ts` — read-only GitHub REST metadata endpoint.
- `components/ecosystem-live-status.tsx` — client-side repository activity/status panel.
- `lib/ecosystem-repositories.ts` — typed-as-const repository catalogue.
- `docs/ecosystem-repository-registry.md`, `docs/release-checklist.md`, and `docs/plugin-skills/opeclax-operations-orchestration/SKILL.md`.

Branch-only supporting changes:
- Added responsive styles for the imported activity panel to `app/globals.css`; the base page layout classes already existed.
- Expanded `.github/workflows/main.yml` push filters to include `integration/**`, so this branch can receive the repository's build/test CI. The workflow performs verification/build only; no deploy step is present.

Explicitly not imported:
- Preview D1 guard and migration-baseline scripts: their hard-coded D1 expectations do not match the primary repository's current `wrangler.jsonc` configuration, and the referenced `wrangler.pr1-preview.jsonc` is absent on the primary default branch. Importing them would create a false safety signal.
- Preview E2E/runtime scripts: they require credentials and/or perform stateful requests; they need a separately approved, correctly configured disposable Preview target.
- GitHub token setup guide: its Worker/branch references are tied to a different Preview environment.
- Source deployment workflows and lockfiles: no workflow or dependency/lockfile was copied from the secondary repository.

No new dependency was added. The API uses unauthenticated public GitHub metadata by default and sends `GITHUB_READ_TOKEN` only for catalogue entries explicitly marked private. Validation and Preview verification remain pending.


## Preview Hub and validation evidence

- Added `app/preview-hub/page.tsx` as a navigation-only hub for the five approved Preview sources. It links externally and does not iframe, proxy, share cookies, or connect runtimes.
- Added a link to the hub from `/ecosystem` and compact responsive styles for the hub cards/boundary note.
- Added `tests/ecosystem-registry.test.ts` to verify unique repository identities, HTTPS GitHub URLs, explicit private-entry handling, and exclusion of the dropped backend Preview URL.
- The integration CI workflow is active and now includes `integration/**` in its push filter. GitHub created CI runs for the branch, but the jobs terminated before runner allocation: `runner_id=0`, no job steps, and log retrieval returned `BlobNotFound`. This is recorded as **BLOCKED / runner startup**, not as a code-test failure. No npm install, Prisma validation, lint, TypeScript, tests, Next build, or OpenNext build has been evidenced as executed.
- No Preview deployment was started because the required build verification is blocked. No D1 migration or remote database operation was run.
- Latest branch comparison at the time of this update: branch remains one commit behind current `main`; it has not been rebased or merged with `main`.

## Acceptance gates before a consolidated Preview

- Approve the module import list and ownership boundaries.
- Preserve A-only files and tests.
- Reconcile package manifests and regenerate a single reproducible lockfile.
- Keep Worker names and D1 bindings isolated per environment.
- Remove or disable conflicting Jekyll/Pages deployment workflows on this branch only; retain a single explicitly Preview-safe build path.
- Run install, Prisma validation, lint, typecheck, tests, Next build, OpenNext build, and static-site checks.
- Review the complete diff and verify the exact Preview URL/commit before requesting user acceptance.

**Current outcome:** seven source/documentation files imported, Preview Hub added, registry test added, global styles and integration-branch CI filter updated; build validation is blocked before runner allocation and exact Preview verification remains pending. The Vercel backend Preview remains explicitly excluded from this integration scope at the user's request.
