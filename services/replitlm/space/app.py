import gradio as gr
import spaces
import torch
from transformers import AutoConfig, AutoModelForCausalLM, AutoTokenizer

MODEL_ID = "replit/replit-code-v1-3b"
MODEL_REVISION = "cc0a4f17a8d72b71d62ea53cb0e23e4dac352067"

_tokenizer = None
_model = None


def load_model():
    global _tokenizer, _model
    if _model is None:
        config = AutoConfig.from_pretrained(
            MODEL_ID, revision=MODEL_REVISION, trust_remote_code=True
        )
        # Use the regular PyTorch attention path; no Triton kernel is required.
        if hasattr(config, "attn_config"):
            config.attn_config["attn_impl"] = "torch"
        _tokenizer = AutoTokenizer.from_pretrained(
            MODEL_ID, revision=MODEL_REVISION, trust_remote_code=True
        )
        _model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            revision=MODEL_REVISION,
            config=config,
            trust_remote_code=True,
            torch_dtype=torch.float16,
            low_cpu_mem_usage=True,
        )
    return _tokenizer, _model


@spaces.GPU(duration=60)
def generate(prompt: str, max_new_tokens: int, temperature: float):
    if not prompt or not prompt.strip():
        raise gr.Error("Enter a prompt first.")
    tokenizer, model = load_model()
    model.to("cuda")
    try:
        inputs = tokenizer(prompt[:6000], return_tensors="pt")
        inputs = {key: value.to("cuda") for key, value in inputs.items()}
        with torch.inference_mode():
            output = model.generate(
                **inputs,
                max_new_tokens=int(max_new_tokens),
                do_sample=temperature > 0,
                temperature=max(float(temperature), 1e-5),
                top_p=0.95,
                top_k=4,
                eos_token_id=tokenizer.eos_token_id,
            )
        completion = output[0][inputs["input_ids"].shape[-1]:]
        return tokenizer.decode(
            completion,
            skip_special_tokens=True,
            clean_up_tokenization_spaces=False,
        )
    finally:
        model.to("cpu")
        if torch.cuda.is_available():
            torch.cuda.empty_cache()


demo = gr.Interface(
    fn=generate,
    inputs=[
        gr.Textbox(lines=8, label="Prompt", placeholder="Write a Python function..."),
        gr.Slider(16, 256, value=128, step=16, label="Max new tokens"),
        gr.Slider(0, 1.2, value=0.2, step=0.1, label="Temperature"),
    ],
    outputs=gr.Textbox(lines=12, label="Completion"),
    title="OKK · ReplitLM Preview",
    description=(
        "Experimental code-completion demo powered by Replit replit-code-v1-3b. "
        "This Space uses shared ZeroGPU when available; it is not a dedicated GPU service."
    ),
    examples=[
        ["def fibonacci(n):\n    ", 96, 0.2],
        ["function debounce(fn, delay) {\n  ", 96, 0.2],
    ],
    api_name="generate",
)

if __name__ == "__main__":
    demo.queue(default_concurrency_limit=1).launch()
