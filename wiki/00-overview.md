# Project overview

## What OPECLAX.AI is

OPECLAX.AI is an open developer platform combining API documentation, developer identity, API-key lifecycle management, usage controls, a documentation hub and an evolving AI runtime. Its repository contains a Next.js application, Cloudflare Workers/OpenNext configuration, OpenAPI contracts, test suites and a static review surface.

The product is organized into ten parallel workstreams. Their canonical delivery contract is [docs/opeclax-10-workstreams.md](../docs/opeclax-10-workstreams.md).

## Product surfaces

- **Home** — public entry point and product discovery.
- **Dashboard** — developer workspace and account/API-key surfaces.
- **Docs** — product documentation and API reference.
- **AI surfaces** — AIEngine, provider registry, browser adapters and gateway.
- **Integration Hub** — documented external integration references and SDK direction.
- **Operations** — health, usage, audit, CI and Preview verification.

## Repository at a glance

```text
app/                 Next.js App Router pages and route handlers
lib/                 Runtime, identity, security and provider logic
components/          Shared UI components
docs/                Delivery plans and product/operations documents
wiki/                This contributor and operator handbook
openapi/             OpenAPI contract
tests/               Unit and security regression tests
migrations/          Wrangler D1 SQL files (do not apply in this workstream)
services/            Experimental services, including ReplitLM Space
public/              Static public assets and contracts
assets/              Project identity and README artwork
```

## System boundaries

1. Browser AI adapters use browser-provided capabilities where supported. They must not silently send prompts to remote services.
2. Remote inference is server-side, opt-in and controlled by provider configuration.
3. Provider availability is a runtime capability state, not an assumption based on a provider name.
4. CI must use mocks and must not download large models or make paid inference calls.
5. Preview and Production are separate environments. A successful Preview build does not certify Production readiness.

## Current delivery snapshot

The current delivery branch has a broad ten-workstream foundation. The latest recorded Cloudflare Preview build passed Prisma validation, lint, TypeScript, unit/security tests, Next.js build and OpenNext build. The GitHub Actions runner allocation issue, direct HTTP route verification, real Chromium/Safari iOS checks and full dependency-audit triage remain separate gates.

See the evidence ledger in [the ten-workstream plan](../docs/opeclax-10-workstreams.md) before relying on a status claim.
