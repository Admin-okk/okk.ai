# ReplitLM integration

OPECLAX.AI connects to the Replit code-v1-3b model through a separate GPU-backed inference service. Model weights are not loaded in the Next.js application or Cloudflare Worker.

## Components

- OPECLAX.AI UI: `/integrations/replitlm`
- Authenticated gateway: `POST /api/integrations/replitlm/completions`
- Inference service: `services/replitlm`
- Upstream model: `replit/replit-code-v1-3b`

The gateway accepts an OPECLAX.AI session or an OPECLAX.AI API key, applies a request limit, forwards only the generation payload, and records audit metadata without storing prompt contents.

## Budget and deployment constraints

See [the zero-budget GPU deployment plan](./replitlm-zero-budget.md). A dedicated always-on GPU is not available on a guaranteed basis at USD 0; do not provision paid hardware under the current budget. Hugging Face ZeroGPU is shared and quota-limited, and its Gradio-only runtime is not compatible with this FastAPI container without an adapter.

## Run the inference service

Deploy `services/replitlm` to a GPU-backed container host. A GPU with sufficient VRAM is recommended; CPU inference may be extremely slow.

Required environment:

- `INFERENCE_API_TOKEN`: long random bearer token shared only between OPECLAX.AI and the inference service.
- `REPLITLM_MODEL_ID`: optional; defaults to `replit/replit-code-v1-3b`.
- `REPLITLM_MODEL_REVISION`: recommended immutable Hugging Face revision for reproducible deployments.
- `PORT`: optional; defaults to 8000 in the container.

The container exposes `GET /health` and authenticated `POST /v1/completions`.

## Configure OPECLAX.AI

Set these server-side Worker secrets/variables in the Preview environment:

- `REPLITLM_INFERENCE_URL`: base URL of the private inference service, without a trailing slash.
- `REPLITLM_INFERENCE_TOKEN`: the same bearer token as `INFERENCE_API_TOKEN`.

Do not expose either value through `NEXT_PUBLIC_*`, source files, logs, or browser responses. The OPECLAX.AI gateway returns 503 until both values are configured.

## Model and code licensing

The model checkpoint and vocabulary are CC BY-SA 4.0. The upstream model implementation files are Apache 2.0. Provide Replit attribution and a link to the CC BY-SA 4.0 license; indicate modifications and review share-alike obligations before distributing model weights or derivatives. The model card reports a 2.7B-parameter code-completion model and lists 20 programming and markup languages.

The upstream repository is archived. It documents loading with Hugging Face Transformers and `trust_remote_code=True`. The inference image therefore downloads executable model code at startup. Pin `REPLITLM_MODEL_REVISION`, review that revision, and rebuild deliberately when updating it.

## Operational boundary

This repository change does not provision GPU infrastructure, download model weights into OPECLAX.AI, or deploy a model endpoint. The playground becomes functional after the inference container is deployed and the two Preview-only OPECLAX.AI secrets are configured. No production or billing resources are created by this integration.
