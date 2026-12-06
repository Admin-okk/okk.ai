# ReplitLM: zero-budget GPU deployment plan

## Decision and hard budget guard

- Maximum authorized spend: **USD 0**.
- Do not request paid hardware, buy credits, attach a payment method, enable autoscaling, or upgrade a Space to paid hardware.
- Do not deploy to Production while the inference runtime is unverified.
- A dedicated, always-on GPU is not guaranteed at USD 0. It requires an existing GPU owned by the project or an approved community hardware grant.

## Available zero-cost route: Hugging Face ZeroGPU

Hugging Face ZeroGPU provides shared, dynamically allocated NVIDIA RTX PRO 6000 Blackwell compute. It is not a dedicated GPU and does not promise continuous availability.

As documented by Hugging Face on 2026-11-28:
- Free personal accounts in good standing (verified email and account older than 30 days) can host up to two ZeroGPU Spaces.
- ZeroGPU currently supports Gradio Spaces, not the existing FastAPI Docker service as-is.
- The documented free-account GPU quota is 5 minutes per day. Space visitors consume their own account quota when they call a ZeroGPU Space; queue priority and availability vary.
- GPU is dynamically allocated for decorated function calls and released afterward. The current ZeroGPU guidance requires model placement on CUDA at module scope and supports Gradio 4+ with the current PyTorch 2.8+ runtime.
- ZeroGPU is free, but its shared/limited model does not satisfy OPECLAX.AI's dedicated, always-on requirement.

Official references:
- https://huggingface.co/docs/hub/spaces-zerogpu
- https://huggingface.co/docs/hub/spaces-overview
- https://huggingface.co/docs/hub/spaces-gpus

## Dedicated GPU route at USD 0: Community GPU Grant

Hugging Face accepts Community GPU Grant applications for qualifying public ML demos and projects that cannot pay for required hardware. A grant may cover a dedicated GPU when ZeroGPU cannot meet the use case, including always-on serving. Approval, hardware type, duration and availability are decided by Hugging Face and are not guaranteed.

Required next steps:
1. Create a public Hugging Face Space for the OPECLAX.AI ReplitLM demo.
2. Use the separate Gradio demo in services/replitlm/space; the existing FastAPI Docker service is not compatible with ZeroGPU directly. Keep the private OPECLAX.AI gateway disconnected until a reviewed Gradio client adapter exists.
3. Validate model loading and one real completion on available free ZeroGPU quota. The model must be loaded and moved to CUDA at module scope, with inference wrapped in @spaces.GPU.
4. Submit a Community GPU Grant request from the Space settings workflow only after real inference and public evidence exist. Explain the public demo, strict USD 0 budget and why shared ZeroGPU queue limits prevent sustained testing; do not imply approval or dedicated hardware is guaranteed.
5. Keep the Space on free/static hardware until written grant approval and a zero-cost hardware allocation are visible in the account.
6. Only after grant approval, deploy the granted hardware and connect it to OPECLAX.AI Preview with server-side secrets.

Grant guidance:
- https://github.com/huggingface/skills/blob/main/skills/huggingface-spaces/references/grants.md

## Cost quote before any paid deployment

Hugging Face's published on-demand Spaces prices are:
| Dedicated hardware | Hourly | 24/7 estimate (720 h) |
| --- | ---: | ---: |
| NVIDIA T4 small (16 GB VRAM) | USD 0.40 | USD 288/month |
| NVIDIA L4 (24 GB VRAM) | USD 0.80 | USD 576/month |

These are provider list-price estimates before taxes, storage, network or any other possible charges. They are **not approved** and must not be provisioned under the current USD 0 budget.

Pricing source: https://huggingface.co/pricing

## Current OPECLAX.AI service integration

The existing OPECLAX.AI gateway expects a private FastAPI-compatible endpoint:
- `GET /health`
- `POST /v1/completions`
- Bearer token authentication

OPECLAX.AI Preview secrets:
- `REPLITLM_INFERENCE_URL`
- `REPLITLM_INFERENCE_TOKEN`

Inference service secret:
- `INFERENCE_API_TOKEN`

Never put these secrets in Git, client-side code, screenshots, issue comments or chat. Do not configure them until a real endpoint has been provisioned and verified.

## Security note

A security scan on the parent ReplitLM integration reported GHSA-3863-2447-669p against `transformers==4.28.1`. This branch updates the pin to 4.36.2, which is above the advisory's patched minimum (4.36.0). This dependency change still requires a clean build, model-load test and a fresh dependency/security scan before deployment.

The model loader uses `trust_remote_code=True`. Pin `REPLITLM_MODEL_REVISION` to a reviewed immutable model revision before running the service.

## Status

- UI and authenticated OPECLAX.AI gateway: present in the parent integration branch.
- Dedicated GPU: **not provisioned**.
- Free ZeroGPU: possible only as a shared, quota-limited Gradio route; not yet implemented in this repository.
- Community GPU Grant: not submitted; requires a public Space and account-side action.
- Paid GPU: **blocked by the USD 0 budget**.
- Preview secrets: not configured.
- Live inference: not verified.
