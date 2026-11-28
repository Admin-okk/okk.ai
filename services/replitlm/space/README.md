---
title: OKK ReplitLM Preview
emoji: 🧪
colorFrom: gray
colorTo: blue
sdk: gradio
sdk_version: 4.44.1
app_file: app.py
pinned: false
license: cc-by-sa-4.0
---

# OKK ReplitLM Preview

A public, experimental code-completion demo for OKK, powered by Replit's replit-code-v1-3b model.

## Compute and budget

This Space is designed for Hugging Face ZeroGPU where available. ZeroGPU is shared, dynamically allocated and quota-limited. It is not a dedicated or always-on GPU. The current OKK budget cap is USD 0: do not upgrade hardware, buy credits or attach a payment method.

A dedicated GPU at zero cost requires existing project-owned hardware or an approved Hugging Face Community GPU Grant. Grant approval and hardware allocation are not guaranteed.

## Model provenance and license

- Model: https://huggingface.co/replit/replit-code-v1-3b
- Pinned immutable revision: cc0a4f17a8d72b71d62ea53cb0e23e4dac352067
- Model checkpoint and vocabulary: CC-BY-SA-4.0; attribute Replit and link the license.
- Model source code files: Apache-2.0.

The app pins an immutable model revision because the model requires trust_remote_code. Review the pinned Python model code before enabling public inference. Do not silently switch to the moving main branch.

## API

The Gradio function is exposed as the generate API. This Space is a demo and does not implement the private FastAPI /health and /v1/completions contract used by the OKK production gateway. A reviewed adapter is required before connecting it to OKK.

## Limitations

- Public prompts may be processed by the model; do not submit secrets, private source code or personal data.
- Output is untrusted generated code and must be reviewed before execution.
- GPU allocation, queue time and free quota are controlled by Hugging Face.
