# OPECLAX.AI ReplitLM — Community GPU Grant application pack

Status: preparation only. No application has been submitted and no GPU has been allocated.

## Budget and approval guard

- Authorized spend: USD 0.
- Do not attach a payment method, buy credits, upgrade hardware or enable paid replicas.
- Request a grant only through the Hugging Face Space's official Community GPU Grant flow.
- Do not treat this document as confirmation of approval. Hugging Face decides eligibility, hardware, duration and renewal.

## Project details to fill before submission

- Hugging Face namespace: [CONFIRM USERNAME]
- Public Space URL: [ADD AFTER SPACE CREATION]
- GitHub project: https://github.com/zskbot/OPECLAX.AI
- Space name: okk-replitlm
- Model: replit/replit-code-v1-3b
- Immutable model revision: cc0a4f17a8d72b71d62ea53cb0e23e4dac352067
- SDK: Gradio
- Current free fallback: ZeroGPU, shared and quota-limited
- Requested support: a grant-funded dedicated GPU allocation, only if Hugging Face approves it

## Draft application narrative

OPECLAX.AI is an open-source developer platform and documentation workspace. This Space is a public, reproducible demonstration of ReplitLM code completion for developers exploring Python, JavaScript, TypeScript, SQL, HTML and related programming workflows.

The project uses Replit's 2.7B-parameter replit-code-v1-3b model, pinned to an immutable repository revision. The demo is deliberately separated from OPECLAX.AI's documentation-support assistant: ReplitLM is used for code completion and is not represented as an instruction-tuned support chatbot.

We are operating under a strict USD 0 budget and cannot pay for dedicated GPU hardware or prepaid inference credits. Hugging Face ZeroGPU is the initial no-cost validation path, but it is shared, quota-limited and not suitable for reliable continuous availability. We are therefore requesting consideration for a community GPU grant to support a dedicated, grant-funded demonstration endpoint if the project meets Hugging Face's criteria.

The intended public deliverables are:
1. A public Space with reproducible setup instructions and a pinned model revision.
2. A working code-completion demo with bounded prompt and output sizes.
3. Clear attribution and license compliance for Replit's model artifacts.
4. A public technical report describing latency, queue behavior, reliability and resource use after real testing.
5. A clear user warning that generated code is untrusted and must be reviewed.

No private user code, API keys or personal data are required for the public demo. We will not claim performance or user adoption metrics until they have been measured. We will keep the service on free ZeroGPU or static hosting unless and until a grant is explicitly approved.

## Why a dedicated allocation may be useful

A dedicated grant-funded allocation could reduce shared queue uncertainty and make a stable public demonstration possible. The project does not claim that a dedicated GPU is technically mandatory for this 2.7B model; ZeroGPU is being used first to validate the workload. A dedicated allocation is requested only for improved availability and sustained public testing, subject to Hugging Face's grant decision.

## Evidence checklist before submitting

- [ ] Create the public Space under the confirmed Hugging Face namespace.
- [ ] Verify Space build succeeds on ZeroGPU.
- [ ] Run real inference using the account's free quota.
- [ ] Record actual model-load time, first-token latency, completion latency, GPU memory and failure rate.
- [ ] Add screenshots of the live Space and successful completion, without exposing secrets.
- [ ] Verify the immutable model revision and review all remote Python model code.
- [ ] Confirm the public README contains Replit attribution and CC-BY-SA-4.0 license link.
- [ ] Submit the grant form from the Space settings only after the evidence above exists.
- [ ] Keep paid hardware disabled until written grant approval is visible in the account.

## Official references

- ZeroGPU: https://huggingface.co/docs/hub/spaces-zerogpu
- Spaces GPU upgrades and grants: https://huggingface.co/docs/hub/spaces-gpus
- Spaces overview: https://huggingface.co/docs/hub/spaces-overview
- Model card and license: https://huggingface.co/replit/replit-code-v1-3b
- Immutable model revision: https://huggingface.co/replit/replit-code-v1-3b/tree/cc0a4f17a8d72b71d62ea53cb0e23e4dac352067
