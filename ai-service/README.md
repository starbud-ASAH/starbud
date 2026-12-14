# Starbud AI Service

FastAPI service untuk intent classification, sentiment analysis, dan Hybrid
FAISS RAG chatbot Kedai Kopi Starbud.

## 1. Siapkan environment

Dari root project:

```bash
npm run ai:setup
```

Perintah ini membuat `ai-service/.venv` dan meng-install `requirements.txt`.

## 2. Taruh hasil export training

Copy artefak dari Colab ke:

```
ai-service/models/intent_pipeline.pkl
ai-service/models/sentiment_pipeline.pkl
ai-service/models/rag_tfidf.pkl
ai-service/models/faiss_index.bin
ai-service/models/rag_chunks.json
ai-service/models/intent_metadata.json
ai-service/models/sentiment_metadata.json
ai-service/data/processed/knowledge_base.json
```

Cek kelengkapan:

```bash
npm run ai:check
```

## 3. Konfigurasi

Opsional untuk dev lokal: copy `ai-service/.env.example` menjadi
`ai-service/.env`. Token boleh dikosongkan. Jika `STARBUD_SERVICE_TOKEN` diisi,
samakan nilainya dengan `CHATBOT_SERVICE_TOKEN` di `.env.local` project utama.

Model embedding `intfloat/multilingual-e5-small` akan diunduh otomatis ke
`models/hf_cache` saat pertama kali dijalankan. LLM Qwen nonaktif secara
default (`STARBUD_USE_LLM=false`).

## 4. Jalankan

```bash
npm run ai:dev
```

Service berjalan di `http://127.0.0.1:8000`. Untuk menjalankan API Express,
AI service, dan Next.js sekaligus:

```bash
npm run dev:all
```

## 5. Endpoint

- `GET /health`
- `GET /api/v1/faq-templates`
- `GET /api/v1/menu`
- `POST /api/v1/chat` body `{ "pertanyaan": "..." }`
- `POST /api/v1/intent` body `{ "text": "..." }`
- `POST /api/v1/sentiment` body `{ "text": "..." }`
- `GET /api/v1/content-ideas/health`
- `POST /api/v1/content-ideas/generate` (`multipart/form-data`: `image`, opsional `brief`)

Fitur Ide Konten memakai Gemini dan membutuhkan `GEMINI_API_KEY` di
`ai-service/.env` (lihat `.env.example`). Panel admin mengakses endpoint ini
lewat route server `/api/admin/ai/generate`, sehingga API key tidak pernah
dikirim ke browser.

Jika `STARBUD_SERVICE_TOKEN` diisi, endpoint selain `/health` membutuhkan
header `X-Chatbot-Token`.
