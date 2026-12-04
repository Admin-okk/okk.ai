# AIEngine and runtime

## Responsibility

AIEngine provides a provider-neutral orchestration layer for supported tasks. It coordinates task input, provider selection, session lifecycle, execution and normalized outcomes. It should not embed provider credentials or assume every browser supports every capability.

## Task lifecycle

1. Validate task type and input bounds.
2. Resolve capability requirements.
3. Ask the Provider Registry for eligible providers.
4. Select the configured primary provider.
5. Execute within a bounded timeout.
6. Apply fallback only when the failure is classified as retryable and an eligible fallback exists.
7. Normalize the result and emit privacy-safe telemetry.
8. Release or dispose session resources when the task lifecycle ends.

## Session lifecycle

Sessions should have explicit creation, reuse and disposal semantics. Concurrent creation for the same logical session must not create duplicate resources. Cancellation and disposal must be idempotent. Long-lived sessions require bounds and cleanup policies.

## Fallback policy

Fallback is not a blanket retry. Do not switch providers for invalid input, authorization failures, unsupported tasks or policy denials. A retryable transport/provider failure may use the configured fallback if the capability is available.

Record the reason for fallback without logging prompt content, credentials or raw provider responses.

## Runtime state

Distinguish:
- ready — provider is available for the requested task.
- loading — initialization or model download is in progress.
- unavailable — provider exists but cannot currently execute.
- unsupported — runtime/browser does not expose the required capability.
- unknown — capability has not been determined.

Never treat unknown or merely downloadable as ready.

## Testing

Unit tests should inject deterministic mock providers and clocks. CI must not download model weights, call paid inference endpoints or require external provider credentials.
