# Provider Registry and Browser AI

## Provider Registry

The registry is the source of truth for provider identity, supported tasks, capability state and fallback eligibility. A provider name alone is not proof of readiness.

Recommended normalized states:

| State | Meaning | Eligible for execution |
|---|---|---|
| available | Required capability is present and ready | Yes |
| downloadable | Runtime can obtain a model, but it is not ready yet | No |
| downloading | Model initialization/download is in progress | No |
| unavailable | Provider is known but currently unusable | No |
| unsupported | Runtime does not support the capability | No |
| unknown | Capability has not been probed | No |

## Seven browser AI APIs

The browser adapter layer covers these browser-native API families:

1. Translator
2. Language Detector
3. Summarizer
4. Language Model / Prompt
5. Writer
6. Rewriter
7. Proofreader

Browser support and API names can change across browser versions and experimental flags. Feature-detect at runtime; never assume universal availability.

## Adapter contract

Each adapter should expose a consistent contract:

- capability detection;
- supported task and input constraints;
- availability and model lifecycle state;
- normalized execution result;
- cancellation/disposal where supported;
- typed, privacy-safe errors.

Mocks verify contract shape and error handling. They do not prove that a browser implementation exists or works.

## Privacy

Prefer on-device execution when supported and selected. Explain when a task uses a remote provider. Do not silently upload prompt text, document contents or browsing data.

## Real-browser matrix

Record browser name, exact version, OS/device, API availability, model readiness, task result and any required flags. Chromium desktop and Safari on a real iOS device must be tracked separately. A mocked Node test is not a browser compatibility result.
