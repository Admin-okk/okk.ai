# Security Policy

OPECLAX.AI is an open-source API documentation and developer platform, evolved from the OPECLAX.AI project. We take reports about vulnerabilities in the application, API, authentication, API-key handling, documentation pipeline and deployment configuration seriously.

## Supported versions

Security fixes are prioritized for the latest code on the default branch. Feature branches and preview deployments are provided for evaluation and may contain incomplete or experimental changes. Do not use a Preview environment to store production data or credentials.

## Reporting a vulnerability

**Please do not report exploitable vulnerabilities in public GitHub Issues, Discussions, pull requests or social media.**

1. Open the repository's **Security** tab.
2. Choose **Report a vulnerability** to create a private vulnerability report, if private vulnerability reporting is enabled.
3. Include the affected commit or deployment, affected component/route, prerequisites, reproducible steps, impact and a minimal proof of concept.
4. If private vulnerability reporting is unavailable, contact the repository owner privately through GitHub before sharing technical details publicly.

Do not include real user data, passwords, API keys, session cookies, access tokens or other secrets in a report. Use synthetic examples and redact logs.

## What to expect

- The maintainers will acknowledge and triage reports as soon as reasonably possible.
- We may ask for additional details to reproduce or validate the issue.
- A fix, mitigation or coordinated disclosure timeline will be discussed with the reporter.
- Please allow maintainers a reasonable opportunity to investigate and prepare a fix before public disclosure.

No fixed response or remediation SLA is promised.

## Scope and safe-harbor expectations

Testing must be limited to systems and environments you own or are explicitly authorized to assess. Do not access, modify, exfiltrate or delete another person's data; disrupt service; perform denial-of-service testing; use social engineering; or test third-party infrastructure without permission.

The repository's browser terminal is an educational simulator, not a real shell. Do not treat it as authorization to execute commands against external systems.

## Secret exposure

If a credential is accidentally committed, assume it is compromised: revoke or rotate it immediately, then notify maintainers privately. Removing a value from a later commit does not invalidate the exposed credential.
