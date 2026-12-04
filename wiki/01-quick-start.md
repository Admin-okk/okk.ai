# Quick start

## Requirements

- Node.js 22.12 or newer.
- npm.
- Git and access to the OPECLAX.AI repository.
- A supported editor.

You can review the source on GitHub without installing anything. Local commands below are for a development environment.

## Install

```bash
git clone https://github.com/zskbot/OPECLAX.AI.git
cd OPECLAX.AI
npm install
cp .env.example .env
npm run db:validate
```

Set local-only values in `.env` using the variable names and descriptions in `.env.example`. Never paste real credentials into commits, issues or chat.

## Run locally

```bash
npm run dev
```

For a Workers-compatible build and local preview:

```bash
npm run cf:build
npm run cf:preview
```

## Quality gates

Run the same source checks used by the project:

```bash
npm run db:validate
npm run lint
npm run typecheck
npm test
npm run build
npm run cf:build
```

The commands validate the application and build output. They do not prove that deployed HTTP routes work, that a real browser supports a browser AI API, or that a remote model is available.

## Safe contribution workflow

1. Start from the current feature branch or a fresh branch based on the intended PR base.
2. Make a focused change and add regression tests.
3. Run the quality gates locally.
4. Push a feature branch and use a Draft PR when acceptance evidence is incomplete.
5. Review Cloudflare Preview build output and route-level checks separately.
6. Update the relevant Wiki page and delivery evidence with the exact commit and result.

## Database and deployment warning

Do not run D1 migrations, `wrangler deploy`, Production deploy commands or custom-domain changes as part of ordinary local setup. The Preview D1 migration command is intentionally separate and is not part of this quick start.
