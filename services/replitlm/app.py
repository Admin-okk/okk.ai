import os
import secrets
from typing import Optional

import torch
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_ID = os.getenv("REPLITLM_MODEL_ID", "replit/replit-code-v1-3b")
MODEL_REVISION = os.getenv("REPLITLM_MODEL_REVISION") or "cc0a4f17a8d72b71d62ea53cb0e23e4dac352067"
API_TOKEN = os.environ["INFERENCE_API_TOKEN"]

app = FastAPI(title="OPECLAX.AI ReplitLM Inference", version="0.1.0")
tokenizer = None
model = None


class CompletionRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=8000)
    maxNewTokens: int = Field(default=128, ge=1, le=512)
    temperature: float = Field(default=0.2, ge=0, le=1.5)


@app.on_event("startup")
def load_model():
    global tokenizer, model
    kwargs = {"trust_remote_code": True}
    if MODEL_REVISION:
        kwargs["revision"] = MODEL_REVISION
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, **kwargs)
    dtype = torch.float16 if torch.cuda.is_available() else torch.float32
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        torch_dtype=dtype,
        low_cpu_mem_usage=True,
        **kwargs,
    )
    if torch.cuda.is_available():
        model.to("cuda")
    model.eval()


def authorize(authorization: Optional[str]):
    expected = f"Bearer {API_TOKEN}"
    if not authorization or not secrets.compare_digest(authorization, expected):
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.get("/health")
def health():
    return {"status": "ok" if model is not None else "loading", "model": MODEL_ID}


@app.post("/v1/completions")
@torch.inference_mode()
def complete(body: CompletionRequest, authorization: Optional[str] = Header(default=None)):
    authorize(authorization)
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model is loading")
    inputs = tokenizer(body.prompt, return_tensors="pt")
    device = next(model.parameters()).device
    inputs = {key: value.to(device) for key, value in inputs.items()}
    kwargs = {
        "max_new_tokens": body.maxNewTokens,
        "do_sample": body.temperature > 0,
        "temperature": max(body.temperature, 1e-5),
        "top_p": 0.95,
        "top_k": 4,
        "eos_token_id": tokenizer.eos_token_id,
    }
    output = model.generate(**inputs, **kwargs)
    generated = output[0][inputs["input_ids"].shape[-1]:]
    text = tokenizer.decode(
        generated,
        skip_special_tokens=True,
        clean_up_tokenization_spaces=False,
    )
    return {"text": text, "model": MODEL_ID}
