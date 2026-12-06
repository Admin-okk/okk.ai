# QA and troubleshooting

## CI failure before steps start

Symptoms:
- GitHub job ends within a few seconds.
- Job reports `runner_id: 0` and an empty runner name.
- Job has an empty `steps` array.

Interpretation: the job did not reach a normal runner-execution phase. This is not evidence of a TypeScript, ESLint, test or Next.js build failure.

Investigate separately:
1. Confirm workflow run and attempt IDs.
2. Fetch job metadata and compare runner ID, labels, timestamps and steps.
3. Check repository Actions policy and allowed actions.
4. Check account/organization Actions usage, billing and hosted-runner availability in GitHub settings.
5. Check GitHub Status for an incident affecting Actions.
6. Only rerun after a configuration or service condition changes; repeated retries without new evidence are not useful.

Do not create self-hosted runners or add privileged tokens merely to bypass an allocation problem. Runner administration may require account-owner permissions unavailable to repository automation.

## Build failure after steps start

Once a runner is assigned and steps exist, diagnose the first failing step from logs. Separate dependency install, Prisma, lint, typecheck, tests, Next.js and OpenNext failures. Fix the earliest causal failure first, then rerun the full gate.

## npm audit

Do not run `npm audit fix` blindly. Capture the full JSON report, group advisories by package and dependency path, identify direct versus transitive dependencies, inspect patched versions and semver impact, then update the smallest safe dependency set. Re-run install, tests, build and Preview verification. Do not claim the audit is clean until the full report has zero unresolved findings or each exception is explicitly documented.

## Preview routes unavailable

A Preview deployment record is not an HTTP test. Verify DNS/network reachability from an independent client, then test each route and record the response. Do not treat a local build as a substitute for deployed runtime evidence.

## Browser AI API unavailable

Check exact browser version, OS, feature flags, secure-context requirements and runtime capability detection. A mock test passing does not prove the real API is enabled. Record unsupported as a valid outcome rather than forcing an incorrect ready state.

## Safari iOS

Use a real iPhone/iOS Safari session for acceptance. Record OS version, Safari version, device class, API availability and result. Chromium desktop evidence cannot be reused as Safari evidence.

## Evidence template

```text
Commit:
Environment:
Build ID:
Check:
Command / URL:
Expected:
Actual:
Status: pass | fail | blocked | not run
Timestamp:
Evidence link:
```
