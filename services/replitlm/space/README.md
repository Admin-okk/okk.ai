---
title: OPECLAX.AI ReplitLM Preview
emoji: 🧪
colorFrom: gray
colorTo: blue
sdk: gradio
sdk_version: 5.11.0
app_file: app.py
pinned: false
license: cc-by-sa-4.0
---

# OPECLAX.AI ReplitLM Preview

A public, experimental code-completion demo for OPECLAX.AI, powered by Replit's replit-code-v1-3b model.

## Compute and budget

Select ZeroGPU in the Space hardware settings. Do not select a paid GPU, buy credits, attach a payment method or enable paid replicas. The authorized budget is USD 0.

ZeroGPU dynamically allocates shared NVIDIA RTX PRO 6000 Blackwell compute per decorated function call. It is quota-limited and is not a dedicated or always-on GPU. Free personal accounts in good standing (verified email and account older than 30 days) can host up to two ZeroGPU Spaces.

A dedicated GPU at zero cost requires existing project-owned hardware or an approved Hugging Face Community GPU Grant. Grant approval, GPU type and duration are not guaranteed.

## Model provenance and license

- Model: https://huggingface.co/replit/replit-code-v1-3b
- Pinned immutable revision: cc0a4f17a8d72b71d62ea53cb0e23e4dac352067
- Model checkpoint and vocabulary: CC-BY-SA-4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Credit Replit, link the license and indicate modifications.
- Model source code files: Apache-2.0.

The app pins an immutable revision because the model requires trust_remote_code=True. The pinned Python source must be reviewed before public inference. Do not silently switch to the moving main branch.

## ZeroGPU implementation

- Gradio 5.11.0 includes the fix for GHSA-j2jg-fq62-7c3h; do not downgrade below 5.11.0.
- Model loading and .to("cuda") happen at module scope, as required by the current ZeroGPU guidance.
- GPU-dependent generation is wrapped in @spaces.GPU.
- The app limits input context to 2,048 tokens and generated output to 256 tokens.
- The Space uses the PyTorch path and disables the model's Triton attention implementation.

## API and OPECLAX.AI gateway

The Space exposes the Gradio generate API. It does not implement the private FastAPI /health and /v1/completions contract used by the separate OPECLAX.AI gateway. Do not connect it directly to that gateway until a reviewed server-side Gradio client adapter has been implemented and tested.

## Limitations and safety

- Public prompts may be processed by the model. Do not submit secrets, private source code or personal data.
- Generated code is untrusted and must be reviewed before execution.
- GPU allocation, queue time and free quota are controlled by Hugging Face.
- ReplitLM is a code-completion model, not an instruction-tuned support chatbot. Ask OPECLAX.AI remains a separate documentation retrieval feature.
