# Architecture

## High-level request flow

```mermaid
flowchart TB
  V[Visitor / Developer] --> UI[Next.js App Router]
  UI --> R[Route handlers]
  R --> ID[Developer identity]
  R --> KEY[API key authorization]
  R --> DOC[Documentation service]
  R --> AI[AIEngine / Gateway]
  R --> OBS[Rate limit / audit / usage]
  ID --> DB[(D1 through Prisma adapter)]
  KEY --> DB
  DOC --> DB
  OBS --> DB
  AI --> REG[Provider Registry]
  REG --> LOCAL[Browser AI capability]
  REG --> REMOTE[Opt-in remote provider]
```

## Application layer

The Next.js App Router provides product pages and route handlers. Server-only operations include session verification, API-key validation, database access, audit events and remote AI provider calls. Client components should not receive secret material or privileged provider configuration.

## Runtime layer

Cloudflare Workers executes the OpenNext output. Wrangler configuration describes bindings and environment-specific behavior. Preview must use its isolated binding configuration; do not infer a safe database target from a Worker name alone.

## Data layer

Prisma models represent application data. Cloudflare D1 is SQLite-based and does not have identical transaction behavior to PostgreSQL. Review transaction assumptions, uniqueness and concurrent writes before proposing schema changes.

No migration is authorized by this Wiki rollout. Migration files are source artifacts only until a separate reviewed Preview migration plan is approved.

## AI layer

AI requests are normalized into task inputs and routed through the AIEngine. The Provider Registry describes capability and availability. Browser adapters expose local browser APIs when the browser supports them. Remote inference is isolated behind the server-side gateway and explicit enablement.

## Observability

Use request IDs to correlate operations. Audit and usage events must not include raw API keys, passwords, session cookies, prompts containing sensitive user data or provider secrets. Fingerprint terminology must remain accurate: the current IP-derived HMAC is not a device fingerprint.

## Design principles

- Least privilege and explicit capability checks.
- Deterministic fallback only for retryable failures.
- Bounded request duration and payload size.
- Secret-safe errors and telemetry.
- Mock-based CI; no paid calls or model downloads.
- Separate build evidence from runtime and browser evidence.
