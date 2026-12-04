# Guarded automatic merge into main

This repository uses a guarded PR-to-main workflow. It merges eligible pull requests automatically only after validation and human-review gates pass.

## Merge gates

1. PR is open, non-draft, targets `main`, and comes from an approved `feat/`, `fix/`, `docs/`, `security/`, `chore/`, `refactor/`, `test/`, or `automation/` branch.
2. PR comes from this same repository; fork PRs are excluded.
3. The primary CI workflow completed successfully for the exact current PR head SHA.
4. Every check run and commit status on that SHA is completed successfully (`success`, `neutral`, or `skipped`).
5. At least one human reviewer other than the PR author approved the exact current PR head SHA (`review.commit_id === pr.head.sha`); a newer `CHANGES_REQUESTED` review on that same SHA blocks merging.
6. GitHub confirms the PR is mergeable, and the merge API pins the exact reviewed head SHA.

The workflow checks when CI completes and when a review is submitted. A new push invalidates the old CI run and requires fresh validation and approval.

## Merge method

Eligible PRs are merged with **Squash**. This automation does not push directly to `main`, force-push, deploy Production, change DNS, modify databases, or handle secrets.

## Required repository settings

- Keep GitHub Actions enabled and grant the workflow the declared minimum permissions.
- Protect `main` with “Require a pull request before merging”, at least one approval, stale-approval dismissal, and required status checks for the primary CI job.
- Restrict direct pushes and force pushes to `main`.
- Do not add bots or broad bypass actors to the protection rule.
- The workflow is an additional application-level gate; it does not replace GitHub branch protection.

## Activation and failure behavior

This workflow only becomes active after its bootstrap PR is reviewed and merged into `main`. If CI is unavailable, fails to start, or reports a failure, automatic merging stops. Do not weaken checks to force a merge.

## Cross-repository coordination

OPECLAX and OPECLAX.AI are one ecosystem, but each repository has its own source of truth, CI, review, and `main` branch. A PR in one repository never auto-merges the other repository. For a coordinated change, cross-link the companion PRs and require each repository to pass its own gates independently.

## Ecosystem alignment

For OPECLAX and OPECLAX.AI, follow the shared rules: [OPECLAX Pages Preview — ECOSYSTEM-RULES.md](https://github.com/zskbot/OPECLAX-PAGES-PREVIEW/blob/preview/pages-foundation/ECOSYSTEM-RULES.md).
