# Warkop Starbud — Website & CMS UMKM Kopi Kayu Bakar

## Ringkasan Proyek

**Warkop Starbud** adalah website profil sekaligus CMS untuk **Warkop Starbud Citra Niaga, Samarinda**. Aplikasi ini menampilkan informasi usaha dan katalog menu kepada pengunjung, serta memberi pengelola panel untuk mengatur konten, memantau aktivitas, dan menggunakan chatbot AI.

**Fitur utama:**

- **Halaman publik:** beranda, menu interaktif dengan varian dan harga dinamis, cerita, galeri, lokasi, berita, dan FAQ.
- **Panel admin:** pengelolaan menu, berita, galeri, konten beranda, pengaturan situs, analitik, dan generator konten AI.
- **Chatbot AI:** tanya jawab dan rekomendasi menu berbasis Hybrid FAISS RAG, klasifikasi intent, dan analisis sentimen.
- **Arsitektur decoupled:** Next.js sebagai frontend, Express sebagai API, FastAPI sebagai layanan AI, serta Supabase sebagai database dan storage.

Data menu utama dirapikan di [`MENU.md`](MENU.md), sedangkan pedoman visual berada di [`DESIGN.md`](DESIGN.md).

---

## Arsitektur Sistem (Decoupled)

Proyek ini menerapkan arsitektur **decoupled** dengan pemisahan peran antar layanan:

```text
┌───────────────────────────┐      Axios (/api/v1/*)      ┌──────────────────────────────┐
│  Frontend (Next.js 16)    │ ──────────────────────────▶ │  Backend API (Express)       │
│  http://localhost:3000    │                             │  http://127.0.0.1:4000       │
│  Tailwind CSS + Radix UI  │ ◀────────────────────────── │  Zod Validation + Auth JWT   │
└───────────────────────────┘      JSON + httpOnly Cookie └──────────────┬───────────────┘
                                                                         │
                                           ┌─────────────────────────────┴─────────────────────────────┐
                                           ▼                                                           ▼
                            ┌──────────────────────────────┐                            ┌──────────────────────────────┐
                            │  Database & Storage          │                            │  AI Service (FastAPI)        │
                            │  Supabase PostgreSQL         │                            │  http://127.0.0.1:8000       │
                            │  + Supabase Storage          │                            │  FAISS RAG + Intent/Sentimen │
                            └──────────────────────────────┘                            └──────────────────────────────┘
```

- **Frontend (`frontend/src/app/`, `frontend/src/components/`, `frontend/src/styles/`):** Next.js 16 (App Router) dengan bundler Turbopack, Tailwind CSS v4, `@radix-ui/react-dialog`, animasi GSAP (`ScrollTrigger` & `ScrollToPlugin`), dan **Axios** (`frontend/src/lib/api/client.ts`) untuk seluruh *networking calls*.
- **Backend (`backend/src/index.ts`, `backend/src/routes/`, `backend/src/controllers/`):** Server **Express** terpisah pada port `4000` dengan CORS (`credentials: true`), validasi skema **Zod**, rate limiting, autentikasi cookie `httpOnly` dengan batas sesi admin absolut 8 jam, serta endpoint RESTful berstandar `/api/v1/*`.
- **AI Service (`ai-service/`):** Layanan **FastAPI** pada port `8000` yang melayani chatbot RAG (`intfloat/multilingual-e5-small` + FAISS + TF-IDF), klasifikasi intent, dan analisis sentimen. Frontend tidak pernah memanggil AI service secara langsung; seluruh panggilan melewati backend dan riwayat inferensi dicatat ke database.

---

## Struktur Proyek

```text
starbud/
├── frontend/                   # Aplikasi Next.js (port 3000)
│   ├── src/
│   │   ├── app/                # App Router: (public), admin, globals.css
│   │   ├── components/         # Komponen UI public & admin
│   │   ├── lib/                # api/client.ts (Axios), helper, tipe data
│   │   ├── types/              # Tipe TypeScript
│   │   └── styles/             # public.css, admin.css, responsive.css
│   ├── public/                 # Aset statis
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── eslint.config.mjs
│   ├── .env.local              # NEXT_PUBLIC_* (tidak di-commit)
│   └── package.json
├── backend/                    # Aplikasi Express.js (port 4000)
│   ├── api/index.ts            # Entry point serverless Vercel
│   ├── src/
│   │   ├── config/             # env, CORS, Supabase client
│   │   ├── controllers/        # Handler endpoint (admin, auth, public)
│   │   ├── middlewares/        # auth, rate-limit, error/http, express bridge
│   │   ├── models/             # Akses data Supabase (menu, news, gallery, dll.)
│   │   ├── services/           # chat AI, konten, media
│   │   ├── schemas/            # Validasi Zod & helper validasi
│   │   ├── lib/                # data default, utils, web-http
│   │   ├── routes/             # Definisi rute /api/v1/*
│   │   └── index.ts            # Entry point Express (/api/v1/* & /health)
│   ├── vercel.json
│   ├── .env                    # PORT, CORS_ORIGIN, SUPABASE_*, token AI (tidak di-commit)
│   ├── tsconfig.json
│   └── package.json
├── ai-service/
│   ├── api_chatbot.py          # REST API FastAPI chatbot, intent, & sentiment
│   ├── chatbot_engine.py       # Engine Hybrid FAISS RAG + guardrails
│   ├── models/                 # Artefak model hasil training (.pkl, .bin, .json, hf_cache)
│   └── data/processed/         # knowledge_base.json
├── supabase/
│   └── migrations/             # Skema tabel CMS, berita, dan chatbot_inference_logs
├── scripts/                    # ai-setup.mjs, ai-dev.mjs, ai-check.mjs, seed.ts
├── package.json                # Orkestrator root (concurrently)
├── DESIGN.md                   # Pedoman sistem desain & tipografi Warkop Starbud
└── FS-QUEST.md                 # Checklist kriteria utama & side quest proyek
```

---

## Menjalankan Proyek

### 1. Instalasi & Environment

```bash
npm install                  # orkestrator root
npm --prefix frontend install
npm --prefix backend install
npm run ai:setup             # membuat ai-service/.venv dan install dependencies Python
npm run ai:check             # memastikan seluruh artefak model AI tersedia
```

Salin env example di masing-masing aplikasi:

- `frontend/.env.example` → `frontend/.env.local` (variabel `NEXT_PUBLIC_*`)
- `backend/.env.example` → `backend/.env` (variabel server/rahasia)

```env
# frontend/.env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

```env
# backend/.env
PORT=4000
CORS_ORIGIN=http://localhost:3000,http://127.0.0.1:3000
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DASHBOARD_TICKET_SECRET=minimal-32-karakter-ubah-di-produksi
```

### 2. Menjalankan Semua Layanan (Decoupled)

```bash
npm run dev:all
```

Perintah di atas menjalankan tiga proses sekaligus:
- **Express Backend:** `http://127.0.0.1:4000` (`npm run backend:dev`)
- **FastAPI AI Service:** `http://127.0.0.1:8000` (`npm run ai:dev`)
- **Next.js Frontend:** `http://localhost:3000` (`npm run dev:web`)

### 3. Perintah Lain & Migrasi Database

```bash
npm run typecheck    # cek TypeScript (tsc --noEmit)
npm run lint         # cek ESLint
npm run build        # build produksi Next.js
npm run db:seed      # seed data awal ke Supabase
npx supabase db push # terapkan migrasi di supabase/migrations/
```

---

## Kesesuaian dengan Side Quest (`FS-QUEST.md`)

| Kategori | Poin Side Quest | Implementasi di Proyek |
|---|---|---|
| **Arsitektur & Teknologi** | Arsitektur *decoupled* (Frontend & Backend terpisah) | Frontend Next.js (`frontend/`, `:3000`) terpisah dari Backend Express (`backend/`, `:4000`) di [backend/src/index.ts](backend/src/index.ts), terhubung via jaringan. |
| **Arsitektur & Teknologi** | *Module bundler* untuk Frontend | Next.js 16 dengan Turbopack / Webpack di [frontend/next.config.ts](frontend/next.config.ts). |
| **Arsitektur & Teknologi** | *CSS Framework* & *Modern UI Components* | Tailwind CSS v4 ([frontend/src/app/globals.css](frontend/src/app/globals.css)) + `@radix-ui/react-dialog` ([frontend/src/app/(public)/page.tsx](frontend/src/app/(public)/page.tsx)). |
| **Arsitektur & Teknologi** | *HTTP Library* Axios | Seluruh *networking calls* frontend memakai instance `axios` dengan `withCredentials: true` di [frontend/src/lib/api/client.ts](frontend/src/lib/api/client.ts). |
| **Integrasi & Data** | Penyimpanan data *persistent* | Supabase PostgreSQL & Storage melalui modul di `backend/src/models/*` dan migrasi di `supabase/migrations/*`. |
| **Integrasi & Data** | RESTful API Express berkonvensi `/api/v1/resource` | Express router di [backend/src/index.ts](backend/src/index.ts) melayani `/api/v1/*`, termasuk `/api/v1/auth/*`, `/api/v1/news`, `/api/v1/menus`, dan `/api/v1/galleries`. |
| **Integrasi & Data** | Simpan riwayat hasil inferensi Gen AI ke database | Tabel `chatbot_inference_logs` ([migrasi](supabase/migrations/20261215000000_create_chatbot_inference_logs.sql)), `recordChatInference()` di [backend/src/models/ai.ts](backend/src/models/ai.ts), dipanggil otomatis di `postChatHandler`, dan dapat dibaca di `GET /api/v1/admin/ai/history`. |
| **Integrasi & Data** | Back-End sebagai penghubung ke layanan Gen AI | [backend/src/services/chatbot.ts](backend/src/services/chatbot.ts) & [backend/src/services/ai-content.ts](backend/src/services/ai-content.ts) memanggil FastAPI dari sisi server sehingga URL/token AI tetap rahasia. |
| **Integrasi & Data** | Front-End menampilkan hasil Data Science | Panel admin menampilkan analitik penjualan & produk ([frontend/src/app/admin/(panel)/stat/page.tsx](frontend/src/app/admin/(panel)/stat/page.tsx)) serta generator konten AI ([frontend/src/app/admin/(panel)/ai/page.tsx](frontend/src/app/admin/(panel)/ai/page.tsx)). |
| **Keandalan** | *Schema Validation* | Validasi payload request memakai **Zod** di [backend/src/schemas/schemas.ts](backend/src/schemas/schemas.ts). |
| **Keandalan** | Penanganan kegagalan aplikasi & layanan AI | Error HTTP/jaringan dipetakan ke pesan ramah di `ApiRequestError` ([frontend/src/lib/api/client.ts](frontend/src/lib/api/client.ts)), dan chatbot otomatis memakai fallback lokal ([frontend/src/lib/chatbot.ts](frontend/src/lib/chatbot.ts)) bila AI service tidak aktif. |
| **Pengalaman Pengguna** | Antarmuka responsif & identitas desain jelas | Tata letak responsif Mobile/Tablet/Desktop di [frontend/src/styles/public.css](frontend/src/styles/public.css) & [frontend/src/styles/responsive.css](frontend/src/styles/responsive.css) mengikuti sistem desain di [DESIGN.md](DESIGN.md). |
| **Kolaborasi & Distribusi** | Kontrak API dengan tim Gen AI | Endpoint & payload kontrak didokumentasikan di [ai-service/README.md](ai-service/README.md) dan tipe `ChatbotEngineResponse` di [backend/src/services/chatbot.ts](backend/src/services/chatbot.ts). |
