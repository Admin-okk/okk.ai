# Documentation governance

## Purpose and source of truth

The repository Wiki is the versioned engineering handbook for contributors and operators. It is maintained beside the application so a reviewer can inspect documentation and code in the same pull request.

Use the right source for each type of information:

| Information | Canonical source |
|---|---|
| Public product/API usage | Application Docs and OpenAPI |
| Architecture and contributor workflow | This Wiki |
| Current workstream scope and evidence | `docs/opeclax-10-workstreams.md` |
| Required Preview checks | `docs/preview-verification-matrix.md` |
| HTTP request/response schemas | `openapi/opeclax.v1.yaml` |
| Historical Wiki changes | [CHANGELOG](CHANGELOG.md) |

Do not copy a time-sensitive build result into several pages. Link to the evidence ledger and identify the exact commit.

## Page structure

- `README.md`: canonical index and navigation.
- `00-overview.md`: product scope and system boundaries.
- `01-quick-start.md`: local setup and safe development.
- `02-architecture.md`: system architecture and request flow.
- `03-platform-workstreams.md`: delivery workstream map.
- `04`–`06`: AI runtime, providers and gateway.
- `07-identity-security.md`: authentication, authorization and security.
- `08-cloudflare-preview.md`: infrastructure and Preview operations.
- `09-qa-troubleshooting.md`: test strategy and diagnostics.
- `10-contributing-glossary.md`: contribution checklist and terminology.
- `11-documentation-governance.md`: this policy.
- `CHANGELOG.md`: dated documentation changes and associated commit references.

Add a new page only when it has a distinct audience or lifecycle. Add it to the index and link it from the relevant existing pages.

## Writing and accuracy rules

1. Prefer task-oriented headings, short paragraphs, tables for comparisons and fenced code blocks for commands.
2. Use exact repository paths, route names, environment names and scope strings.
3. Distinguish **implemented**, **build-verified**, **mock-tested** and **live-verified**. Never treat them as interchangeable.
4. Every test/build/runtime claim must identify its commit and evidence location when available.
5. Mark unverified behavior as pending; do not infer route health from a successful build.
6. Explain Preview and Production boundaries explicitly for operational instructions.
7. Do not include credentials, tokens, cookies, private user data, raw prompts or secret values.
8. Avoid duplicating mutable status data. Link to the canonical workstream ledger instead.

## Change and review workflow

For a code change that affects user-visible behavior, API contracts, architecture, security, setup or operations:

1. Update the relevant Wiki page in the same pull request.
2. Update OpenAPI when an HTTP contract changes.
3. Update the workstream ledger when scope, acceptance criteria or evidence changes.
4. Add a dated entry to `CHANGELOG.md` for meaningful handbook changes.
5. Run `npm run wiki:check` and resolve every broken local link.
6. Include the Wiki changes in the pull-request summary and review them with the code.
7. Keep the pull request Draft while required evidence is incomplete.

Documentation-only changes still require link validation and review. They do not authorize a Preview deployment, Production change, database migration or PR merge.

## Link validation

Run:

```bash
npm run wiki:check
```

The checker scans Markdown files under `wiki/` and validates relative local link targets. External URLs and in-page anchors are intentionally skipped because they require network or rendered-page validation. Re-run the check after moving or renaming a page.

## Release and versioning

The Wiki has no independent release number. Its version is the Git commit that contains it. When linking to a Wiki page for a release note or incident, prefer a commit-pinned GitHub URL rather than a mutable branch URL.

The Wiki changelog records meaningful documentation updates; it is not a substitute for Git history or the application release notes.

## Ownership

The repository maintainers review changes to the Wiki alongside code. Security-sensitive documentation should be reviewed with the Security policy and relevant implementation. When a page conflicts with code or the canonical delivery contract, treat the code and current approved contract as authoritative, then correct the Wiki in a follow-up change.
