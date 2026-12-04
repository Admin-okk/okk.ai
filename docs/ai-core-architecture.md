# OPECLAX.AI AI Core
The AI core is provider-neutral. Product surfaces, including a future `/ai` workspace, depend on `AIEngine`, not provider-specific browser APIs.

## Execution and fallback
`AIEngine` checks provider capability before execution. A preferred provider runs first. Fallback is allowed only for explicit retryable `AIProviderError` failures or providers that report they are not ready. Abort, invalid input and non-retryable errors stop immediately. Unknown capability is never considered ready. Downloadable models require explicit `allowDownload: true`; fallback can be disabled with `fallback: false`.

## Browser adapter tests
The adapter wraps Translator, LanguageDetector, Summarizer, LanguageModel, Writer, Rewriter and Proofreader. Tests inject mock APIs and do not download models.

## Privacy and cost
The browser adapter does not send prompts to OPECLAX.AI servers or remote providers. No hosted model, paid API, secret, database migration or production binding is introduced.

## Extension
Implement `AIProvider`, declare task support and capability accurately, register it, and add adapter contract tests. Keep UI independent of providers.
