export const builtInDocs = [
  {
    id: "builtin-getting-started",
    title: "Getting started with OKK",
    slug: "getting-started",
    summary: "Set up the OKK developer workspace and use the Preview-first delivery workflow.",
    version: "v1",
    category: { name: "Getting started", slug: "getting-started" },
    content: "# Getting started with OKK\n\n## Requirements\n- Node.js 22.12.0 or newer, npm and Git.\n- A local copy of the OKK repository.\n\n## Run locally\n\n    npm install\n    npm run dev\n\nFor validation, run npm run typecheck, npm run lint, npm run test and npm run cf:build.\n\n## Safe delivery\n1. Work on a feature branch.\n2. Verify CI and a Preview deployment.\n3. Check health endpoints and logs.\n4. Keep Production deploys, DNS changes and database migrations behind explicit approval.\n\nNever commit real credentials. Use local-only values copied from .env.example."
  },
  {
    id: "builtin-publishing-docs",
    title: "Publish documentation",
    slug: "publishing-docs",
    summary: "Create and publish versioned documentation pages with Markdown content.",
    version: "v1",
    category: { name: "Documentation", slug: "documentation" },
    content: "# Publish documentation\n\nThe public docs routes expose only pages with status PUBLISHED.\n\n## Page fields\n- title, slug, summary and content (Markdown)\n- version and an existing categorySlug\n- status: DRAFT or PUBLISHED\n\n## API\nPOST /api/docs requires an authenticated administrator session and a same-origin request. New pages should remain DRAFT until reviewed.\n\nReview technical accuracy, links and code examples before publishing."
  },
  {
    id: "builtin-api-auth",
    title: "API authentication and keys",
    slug: "api-authentication",
    summary: "Use OKK bearer API keys safely and keep credentials on trusted servers.",
    version: "v1",
    category: { name: "API reference", slug: "api-reference" },
    content: "# API authentication and keys\n\nProtected OKK API endpoints use bearer authentication. Example header: Authorization: Bearer okk_live_REDACTED.\n\nTreat API keys like passwords. Store them in a server-side secret manager, send them only over HTTPS, grant the minimum required scopes and revoke keys that are no longer needed.\n\nNever put real keys in browser JavaScript, documentation, screenshots, issue comments or chat. Do not log authorization headers. API key access does not imply administrator access to documentation publishing."
  },
  {
    id: "builtin-ask-okk",
    title: "Ask OKK support assistant",
    slug: "ask-okk",
    summary: "Ask questions against published documentation and open the linked source pages.",
    version: "v1",
    category: { name: "Support", slug: "support" },
    content: "# Ask OKK support assistant\n\nAsk OKK is available on the docs index and article pages. It searches published docs and returns relevant source links.\n\n## Grounding and safety\n- Search results use published documentation only.\n- Source links let readers verify the answer.\n- The assistant does not guess unpublished features, account state or live deployment status.\n- The endpoint enforces same-origin requests and a limit of eight questions per minute.\n\n## Model mode\nThe current Ask OKK implementation is retrieval-only: it searches published and reviewed built-in docs and returns matching summaries plus source links. Do not connect the ReplitLM code-completion endpoint as a support chatbot. ReplitLM is code-completion oriented, not an instruction-tuned support model. Enable generated support answers only after selecting and evaluating an instruction-tuned model.\n\nA 503 usually means the D1 binding or rate-limit configuration is not ready. A no-results response means no published article matched."
  }
  ,
  {
    id: "builtin-replitlm",
    title: "ReplitLM inference integration",
    slug: "replitlm-inference",
    summary: "Connect ReplitLM through a private server-side completion endpoint and pin the model revision.",
    version: "v1",
    category: { name: "AI integrations", slug: "ai-integrations" },
    content: "# ReplitLM inference integration\n\nOKK uses a private server-side inference endpoint for code completion. The gateway contract expects GET /health and POST /v1/completions with bearer authentication.\n\n## Server-side configuration\n- REPLITLM_INFERENCE_URL\n- REPLITLM_INFERENCE_TOKEN\n- INFERENCE_API_TOKEN on the inference service\n\nNever place these values in browser bundles or source control. Pin the model to an immutable revision and review custom model code before enabling trust_remote_code.\n\n## Model scope\nReplitLM replit-code-v1-3b is a 2.7B code-completion model. It is not the Ask OKK support-chat model. Keep code completion separate from user-support answers.\n\n## Zero-budget hosting\nHugging Face ZeroGPU is shared and quota-limited, not a dedicated always-on GPU. Dedicated GPU at USD 0 requires existing project hardware or an approved Community GPU Grant. Do not buy credits or upgrade hardware under the current budget cap."
  },
  {
    id: "builtin-preview",
    title: "Preview deployment and verification",
    slug: "preview-deployment",
    summary: "Build and verify the Cloudflare OpenNext Preview without changing Production.",
    version: "v1",
    category: { name: "Deployment", slug: "deployment" },
    content: "# Preview deployment and verification\n\nOKK is a Next.js application using the OpenNext Cloudflare adapter. It includes server routes and a D1 binding, so it is not a static GitHub Pages export.\n\n## Build and local Preview\n- npm run cf:build\n- npm run cf:preview\n\nFor a remote Preview, verify the Cloudflare account, Worker name and D1 binding before deploying. Check the documentation index, article routes, Ask OKK sources, /api/health and Worker logs.\n\nDo not run a Production deployment, change DNS or apply database migrations without explicit authorization."
  }
] as const;
