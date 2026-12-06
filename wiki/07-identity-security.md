# Developer identity and security

## Authentication

The application includes registration, login, logout and session inspection routes. Sessions use signed HTTP-only cookies. Authentication and authorization must be checked on the server for every protected operation.

## API keys

API keys are high-entropy credentials. Show raw key material only once at creation time. Persist only a keyed digest/fingerprint, never the raw secret. Enforce owner checks, expiry and revocation on every request.

## Scopes

Scopes are least-privilege capabilities. Current documented examples include:

- `echo:write` — permission for the sample Echo API.
- `ai:execute` — permission to invoke the AI gateway.

A valid key without the required scope must be denied. Adding a new scope requires route enforcement, tests and OpenAPI updates.

## Security controls

- Rate-limit public authentication and sensitive endpoints.
- Use request IDs for correlation.
- Record audit events for security-relevant mutations.
- Avoid logging credentials, cookies, raw API keys or sensitive prompts.
- Validate same-origin behavior for browser mutations.
- Keep provider secrets in encrypted server-side secret storage.
- Use generic authentication errors where detailed errors could enable account enumeration.

## Fingerprint accuracy

The current request limiter uses an HMAC-derived value based on the request IP. This is a pseudonymous network signal, not a device fingerprint. Do not describe it as device-level identity.

## Incident reporting

Do not publish exploitable vulnerabilities in public issues. Follow [SECURITY.md](../SECURITY.md) and include the affected commit, impact, reproduction conditions and safe remediation proposal. Never attach live credentials or personal data.
