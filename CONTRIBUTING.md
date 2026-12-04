# Contributing to OPECLAX.AI

Thanks for helping improve OPECLAX.AI. Contributions are welcome across the developer portal, API documentation, security, accessibility, tests and integrations.

## Before you start

- Read the [README](README.md) to understand the architecture and current implementation boundaries.
- Review [SECURITY.md](SECURITY.md) before reporting or investigating a security issue.
- Search existing Issues and Pull Requests to avoid duplicate work.
- For substantial changes, open an Issue first to discuss the problem and proposed approach.

## Development environment

Requirements:

- Node.js 22.12 or newer
- npm
- Git

Set up the project:

```bash
git clone https://github.com/zskbot/OPECLAX.AI.git
cd opeclax.ai
npm install
cp .env.example .env
npm run db:validate
npm run dev
```

Configure local environment values using the instructions in `.env.example`. Never copy production credentials into a local environment or commit `.env`, `.dev.vars`, tokens or private keys.

## Branch and commit conventions

Create a focused branch from the appropriate current development branch:

```bash
git switch -c feat/short-description
```

Suggested prefixes:

- `feat/` — new functionality
- `fix/` — bug fix
- `docs/` — documentation
- `refactor/` — internal restructuring
- `test/` — tests
- `chore/` — maintenance and tooling
- `security/` — security hardening

Keep commits small and descriptive. Do not force-push shared branches unless the maintainers have coordinated it.

## Quality checks

Run the checks relevant to your change:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

For Cloudflare Workers compatibility, also run:

```bash
npm run cf:build
npm run cf:preview
```

If a check cannot be run, state that clearly in the Pull Request and explain why. Do not report a check as passing unless it completed successfully.

## Application and data boundaries

- The application uses Next.js App Router with the OpenNext Cloudflare adapter.
- The configured D1 database is a dedicated Preview database. Do not point local or test commands at production data.
- Schema changes must use reviewed, versioned Wrangler D1 migrations in `migrations/`.
- Do not run destructive migrations, seed existing databases, or change infrastructure as part of an unrelated contribution.
- The `/terminal` interface is a browser-side simulator; do not describe it as a real shell.
- ReplitLM ZeroGPU support is experimental until a public Space build and real inference have been verified. Do not claim that a model host, GPU grant or live inference endpoint exists without evidence.

## Pull Requests

1. Use the repository Pull Request template.
2. Keep each PR focused on one logical change.
3. Link related Issues and explain user-visible behavior.
4. Add or update tests and documentation where appropriate.
5. Include screenshots or a short recording for material UI changes.
6. Describe security, privacy, API, environment and database implications.
7. Disclose any unverified behavior, skipped checks or external prerequisites.

Prefer a feature branch and Draft PR while work is incomplete. Preview and automated checks should be reviewed before a change is considered ready. Production deployment, DNS changes, paid resources, database changes and merging are separate release decisions and must not be assumed by a contribution.

## Documentation and licensing

- Write documentation for readers who are new to the feature.
- Keep examples runnable and mark placeholders clearly.
- Never include real credentials, personal data or private logs in examples.
- The repository declares CC0-1.0. Ensure you have the right to contribute submitted material and identify third-party assets or code with their applicable license and attribution. Do not assume a dependency's license is the same as the repository's.

## Review process

Maintainers may request changes for correctness, security, accessibility, performance, maintainability, tests or scope. Be respectful and constructive in reviews. A PR is not accepted until the repository's maintainers approve and merge it.
