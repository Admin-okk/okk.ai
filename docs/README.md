# OPECLAX.AI Developer Documentation

This directory is the public, static developer documentation site for OPECLAX.AI.

- **Published documentation:** https://zskbot.github.io/OPECLAX.AI/#/start/getting-started
- **Getting started:** https://zskbot.github.io/OPECLAX.AI/#/start/getting-started
- **API reference:** https://zskbot.github.io/OPECLAX.AI/#/api/overview
- `index.html` — documentation portal, navigation, search, guides and code examples
- `openapi.yaml` — OpenAPI 3.1 contract
- `opeclax-mark.svg` — canonical OPECLAX.AI brand mark

The site is static and is published through GitHub Pages from the `gh-pages` branch using the `/docs` folder. It does not host Next.js API routes, sessions, database access or secrets. The API application runs separately in its approved Preview environment.

To keep the published site synchronized, update the source files under `docs/` on `main`, review the change, then sync the approved documentation artifacts to `gh-pages/docs` through a pull request.
