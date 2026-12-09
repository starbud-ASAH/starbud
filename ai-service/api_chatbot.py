"""REST API chatbot Starbud.

Jalankan dari folder `ai-service`:

    uvicorn api_chatbot:app --host 127.0.0.1 --port 8000 --reload
"""

from __future__ import annotations

import json
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

from chatbot_engine import (  # noqa: E402
    FAQ_STARTER_TEMPLATES,
    StarbudChatbotEngine,
)

SERVICE_TOKEN = os.getenv("STARBUD_SERVICE_TOKEN", "").strip()
KB_PATH = Path(
    os.getenv("STARBUD_KB_PATH", "data/processed/knowledge_base.json")
)
if not KB_PATH.is_absolute():
    KB_PATH = BASE_DIR / KB_PATH

app = FastAPI(
    title="Starbud AI - Local Gen-AI Chatbot, Intent & Sentiment API",
    description=(
        "REST API UMKM Kedai Kopi Starbud Samarinda berbasis Hybrid FAISS RAG "
        "+ Local Open-Source LLM"
    ),
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "STARBUD_ALLOWED_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

engine: StarbudChatbotEngine | None = None
startup_error: str | None = None
try:
    engine = StarbudChatbotEngine()
except Exception as exc:  # noqa: BLE001
    startup_error = str(exc)


def require_token(
    x_chatbot_token: str | None = Header(default=None, alias="X-Chatbot-Token"),
) -> None:
    if SERVICE_TOKEN and x_chatbot_token != SERVICE_TOKEN:
        raise HTTPException(status_code=401, detail="Token layanan tidak valid.")


def require_engine() -> StarbudChatbotEngine:
    if engine is None:
        raise HTTPException(
            status_code=503,
            detail=f"Model belum siap: {startup_error or 'artefak belum tersedia'}",
        )
    return engine


class ChatRequest(BaseModel):
    pertanyaan: str = Field(..., min_length=1, max_length=300)
    use_llm: bool | None = None


class TextRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1000)


@app.get("/health", tags=["Monitoring"])
def health():
    if engine is None:
        raise HTTPException(
            status_code=503,
            detail=f"Model belum siap: {startup_error or 'artefak belum tersedia'}",
        )
    return {
        "status": "healthy",
        "version": "2.0.0",
        "device": engine.device,
        "chunks": len(engine.chunks),
        "embedding_model": engine.embedding_model_name,
        "llm_enabled": engine.use_llm,
    }


@app.get("/api/v1/faq-templates", tags=["Knowledge Base"])
def faq_templates(_: None = Depends(require_token)):
    return {
        "welcome_message": (
            "Halo! Selamat datang di Kedai Kopi Starbud Samarinda. "
            "Pilih topik di bawah atau ketik langsung pertanyaanmu:"
        ),
        "templates": FAQ_STARTER_TEMPLATES,
    }


@app.get("/api/v1/menu", tags=["Knowledge Base"])
def menu(_: None = Depends(require_token)):
    if not KB_PATH.is_file():
        raise HTTPException(status_code=503, detail="Knowledge base belum tersedia.")
    knowledge = json.loads(KB_PATH.read_text(encoding="utf-8"))
    catalog = knowledge.get("catalog", [])
    return {
        "business_name": knowledge.get("business_name"),
        "official_address": knowledge.get("official_address"),
        "catalog_count": len(catalog),
        "catalog": catalog,
    }


@app.post("/api/v1/chat", tags=["Chatbot"])
@app.post("/api/v1/chatbot", tags=["Chatbot"])
def chat(payload: ChatRequest, _: None = Depends(require_token)):
    current_engine = require_engine()
    if not payload.pertanyaan.strip():
        raise HTTPException(status_code=400, detail="Pertanyaan tidak boleh kosong.")
    try:
        return current_engine.get_response(
            payload.pertanyaan,
            use_llm_override=payload.use_llm,
        )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=500,
            detail="Gagal memproses pertanyaan.",
        ) from exc


@app.post("/api/v1/intent", tags=["NLP"])
def intent(payload: TextRequest, _: None = Depends(require_token)):
    return require_engine().predict_intent(payload.text)


@app.post("/api/v1/sentiment", tags=["NLP"])
def sentiment(payload: TextRequest, _: None = Depends(require_token)):
    return require_engine().predict_sentiment(payload.text)


@app.post("/api/v1/sentiment/batch", tags=["NLP"])
def sentiment_batch(
    reviews: list[str],
    _: None = Depends(require_token),
):
    current_engine = require_engine()
    items = [
        {"text": review, **current_engine.predict_sentiment(review)}
        for review in reviews
        if str(review).strip()
    ]
    return {"total": len(items), "results": items}
