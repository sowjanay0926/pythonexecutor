from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional

app = FastAPI(title="Hybrid Python Web Executor (Dev Only)")


class GenerateRequest(BaseModel):
    prompt: str
    project_id: Optional[str] = None
    target_path: Optional[str] = None


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/ai/generate")
def generate_code(payload: GenerateRequest) -> dict:
    # Dev-only stub. Do NOT execute user code here.
    return {
        "code": "# AI generation stub (dev only)\n"
        "print('Hello from the AI stub')\n"
    }
