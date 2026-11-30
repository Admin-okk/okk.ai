import gradio as gr
import spaces
import torch
from transformers import AutoConfig, AutoModelForCausalLM, AutoTokenizer

MODEL_ID = "replit/replit-code-v1-3b"
MODEL_REVISION = "cc0a4f17a8d72b71d62ea53cb0e23e4dac352067"
MAX_CONTEXT_TOKENS = 2048

# ZeroGPU requires model placement at module scope. PyTorch CUDA emulation
# handles this startup placement; real GPU allocation happens inside @spaces.GPU.
config = AutoConfig.from_pretrained(
    MODEL_ID,
    revision=MODEL_REVISION,
    trust_remote_code=True,
)
if hasattr(config, "attn_config"):
    config.attn_config["attn_impl"] = "torch"

tokenizer = AutoTokenizer.from_pretrained(
    MODEL_ID,
    revision=MODEL_REVISION,
    trust_remote_code=True,
)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_ID,
    revision=MODEL_REVISION,
    config=config,
    trust_remote_code=True,
    torch_dtype=torch.float16,
    low_cpu_mem_usage=True,
)
model.to("cuda")
model.eval()


@spaces.GPU(duration=60)
def generate(prompt: str, max_new_tokens: int, temperature: float):
    if not prompt or not prompt.strip():
        raise gr.Error("Enter a prompt first.")

    inputs = tokenizer(
        prompt,
        return_tensors="pt",
        truncation=True,
        max_length=MAX_CONTEXT_TOKENS,
    )
    inputs = {key: value.to("cuda") for key, value in inputs.items()}

    generation = {
        "max_new_tokens": min(max(int(max_new_tokens), 16), 256),
        "do_sample": float(temperature) > 0,
        "top_p": 0.95,
        "top_k": 4,
        "eos_token_id": tokenizer.eos_token_id,
        "pad_token_id": tokenizer.eos_token_id,
    }
    if generation["do_sample"]:
        generation["temperature"] = min(max(float(temperature), 0.05), 1.2)

    with torch.inference_mode():
        output = model.generate(**inputs, **generation)

    completion = output[0][inputs["input_ids"].shape[-1]:]
    return tokenizer.decode(
        completion,
        skip_special_tokens=True,
        clean_up_tokenization_spaces=False,
    )


demo = gr.Interface(
    fn=generate,
    inputs=[
        gr.Textbox(lines=8, label="Prompt", placeholder="Write a Python function..."),
        gr.Slider(16, 256, value=128, step=16, label="Max new tokens"),
        gr.Slider(0, 1.2, value=0.2, step=0.1, label="Temperature"),
    ],
    outputs=gr.Textbox(lines=12, label="Completion"),
    title="OPECLAX.AI · ReplitLM Preview",
    description=(
        "Experimental code-completion demo powered by Replit replit-code-v1-3b. "
        "GPU is allocated per request by Hugging Face ZeroGPU; it is shared, "
        "quota-limited and not a dedicated always-on service."
    ),
    examples=[
        ["def fibonacci(n):\n    ", 96, 0.2],
        ["function debounce(fn, delay) {\n  ", 96, 0.2],
    ],
    api_name="generate",
)

if __name__ == "__main__":
    demo.queue(default_concurrency_limit=1).launch()
