# Unified AI Gateway

## Purpose

The gateway provides a server-side boundary for remote model providers and normalized AI requests. It is separate from browser-native AI. Provider credentials must remain on the server and must never be exposed to client bundles.

## Provider families

The integration plan includes OpenAI, Claude, Codex-compatible workflows and Fusion aggregation. A provider is considered connected only after its API contract, credential handling, pricing, limits and runtime behavior have been verified.

## Request flow

1. Authenticate the caller using a valid session or a scoped API key.
2. Authorize the `ai:execute` capability.
3. Validate task, provider selection and payload bounds.
4. Check explicit remote-inference enablement.
5. Apply timeout and rate controls.
6. Invoke the selected adapter.
7. Normalize success or typed failure.
8. Emit telemetry without secrets or sensitive prompt content.

## Fusion

Fusion is an orchestration mode, not a claim that every provider is online. It must report which eligible providers participated, apply deterministic aggregation rules and handle partial failures without fabricating success.

## Error handling

Use stable error categories such as invalid request, unauthorized, forbidden, unsupported capability, provider unavailable, timeout and upstream failure. Do not return raw provider stack traces, secret values or internal database error details.

## Cost and safety

- Remote inference must be explicitly enabled.
- CI uses mocks only.
- No model downloads in CI.
- No paid provider call without a separately approved cost policy.
- Apply request and response size limits and bounded timeouts.
- Do not log raw prompts by default.

## API contract

The authoritative HTTP contract is [OpenAPI](../openapi/opeclax.v1.yaml). Update the contract and tests whenever a route, scope or response schema changes.
