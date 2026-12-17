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

- **Frontend (`app/`, `components/`, `styles/`):** Next.js 16 (App Router) dengan bundler Turbopack, Tailwind CSS v4, `@radix-ui/react-dialog`, animasi GSAP (`ScrollTrigger` & `ScrollToPlugin`), dan **Axios** (`lib/api/client.ts`) untuk seluruh *networking calls*.
- **Backend (`backend/src/index.ts`, `backend/src/routes/`, `backend/src/lib/`):** Server **Express** terpisah pada port `4000` dengan CORS (`credentials: true`), validasi skema **Zod**, rate limiting, autentikasi cookie `httpOnly`, serta endpoint RESTful berstandar `/api/v1/*`.
- **AI Service (`ai-service/`):** Layanan **FastAPI** pada port `8000` yang melayani chatbot RAG (`intfloat/multilingual-e5-small` + FAISS + TF-IDF), klasifikasi intent, dan analisis sentimen. Frontend tidak pernah memanggil AI service secara langsung; seluruh panggilan melewati backend dan riwayat inferensi dicatat ke database.

---

## Struktur Proyek

```text
starbud/
├── app/
│   ├── (public)/               # Halaman user: Beranda, Menu, Cerita, Galeri, Lokasi, Berita, FAQ
│   ├── admin/                  # Login & panel admin CMS (Menu, Berita, Galeri, Cerita, Analitik, AI)
│   └── api/                    # Route handler fallback Next.js (saat NEXT_PUBLIC_API_BASE_URL kosong)
├── components/
│   ├── public/                 # Navbar, Footer, NewsCard, PublicShellContext (Chatbot), PublicSmoothScroll
│   └── admin/                  # Komponen panel admin, editor slide/promo/story, form menu
├── lib/
│   ├── api/client.ts           # HTTP client terpusat berbasis Axios (mengarah ke /api/v1/*)
│   ├── repositories/           # Akses data persisten Supabase (menu, berita, galeri, settings, ai, dll.)
│   ├── server/                 # Logika backend: env, auth, http, schemas (Zod), rate-limit, chatbot, handlers
│   ├── chatbot.ts              # Fallback lokal jika layanan AI offline
│   └── data.ts                 # Konstanta & data default aplikasi
├── server/
│   └── index.ts                # Entry point Express Backend API (/api/v1/* & /health)
├── ai-service/
│   ├── api_chatbot.py          # REST API FastAPI chatbot, intent, & sentiment
│   ├── chatbot_engine.py       # Engine Hybrid FAISS RAG + guardrails
│   ├── models/                 # Artefak model hasil training (.pkl, .bin, .json, hf_cache)
│   └── data/processed/         # knowledge_base.json
├── supabase/
│   └── migrations/             # Skema tabel CMS, berita, dan chatbot_inference_logs
├── styles/                     # public.css, admin.css, responsive.css
├── scripts/                    # ai-setup.mjs, ai-dev.mjs, ai-check.mjs, seed.ts
├── DESIGN.md                   # Pedoman sistem desain & tipografi Warkop Starbud
└── FS-QUEST.md                 # Checklist kriteria utama & side quest proyek
```

---

## Menjalankan Proyek

### 1. Instalasi & Environment

```bash
npm install
npm run ai:setup     # membuat ai-service/.venv dan install dependencies Python
npm run ai:check     # memastikan seluruh artefak model AI tersedia
```

Salin `.env.example` menjadi `.env.local`, lalu isi kredensial Supabase dan URL backend:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

### 2. Menjalankan Semua Layanan (Decoupled)

```bash
npm run dev:all
```

Perintah di atas menjalankan tiga proses sekaligus:
- **Express Backend:** `http://127.0.0.1:4000` (`npm run backend:dev`)
- **FastAPI AI Service:** `http://127.0.0.1:8000` (`npm run ai:dev`)
- **Next.js Frontend:** `http://localhost:3000` (`npm run dev`)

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
| **Arsitektur & Teknologi** | Arsitektur *decoupled* (Frontend & Backend terpisah) | Frontend Next.js (`:3000`) terpisah dari Backend Express (`:4000`) di [server/index.ts](server/index.ts), terhubung via jaringan. |
| **Arsitektur & Teknologi** | *Module bundler* untuk Frontend | Next.js 16 dengan Turbopack / Webpack di [next.config.ts](next.config.ts). |
| **Arsitektur & Teknologi** | *CSS Framework* & *Modern UI Components* | Tailwind CSS v4 ([app/globals.css](app/globals.css)) + `@radix-ui/react-dialog` ([app/(public)/page.tsx](app/(public)/page.tsx)). |
| **Arsitektur & Teknologi** | *HTTP Library* Axios | Seluruh *networking calls* frontend memakai instance `axios` dengan `withCredentials: true` di [lib/api/client.ts](lib/api/client.ts). |
| **Integrasi & Data** | Penyimpanan data *persistent* | Supabase PostgreSQL & Storage melalui modul di `lib/repositories/*` dan migrasi di `supabase/migrations/*`. |
| **Integrasi & Data** | RESTful API Express berkonvensi `/api/v1/resource` | Express router di [server/index.ts](server/index.ts) melayani `/api/v1/public/*`, `/api/v1/admin/*`, dan `/api/v1/auth/*`. |
| **Integrasi & Data** | Simpan riwayat hasil inferensi Gen AI ke database | Tabel `chatbot_inference_logs` ([migrasi](supabase/migrations/20261215000000_create_chatbot_inference_logs.sql)), `recordChatInference()` di [lib/repositories/ai.ts](lib/repositories/ai.ts), dipanggil otomatis di `postChatHandler`, dan dapat dibaca di `GET /api/v1/admin/ai/history`. |
| **Integrasi & Data** | Back-End sebagai penghubung ke layanan Gen AI | [lib/server/chatbot.ts](lib/server/chatbot.ts) & [lib/server/ai-content.ts](lib/server/ai-content.ts) memanggil FastAPI dari sisi server sehingga URL/token AI tetap rahasia. |
| **Integrasi & Data** | Front-End menampilkan hasil Data Science | Panel admin menampilkan analitik penjualan & produk ([app/admin/(panel)/stat/page.tsx](app/admin/(panel)/stat/page.tsx)) serta generator konten AI ([app/admin/(panel)/ai/page.tsx](app/admin/(panel)/ai/page.tsx)). |
| **Keandalan** | *Schema Validation* | Validasi payload request memakai **Zod** di [lib/server/schemas.ts](lib/server/schemas.ts). |
| **Keandalan** | Penanganan kegagalan aplikasi & layanan AI | Error HTTP/jaringan dipetakan ke pesan ramah di `ApiRequestError` ([lib/api/client.ts](lib/api/client.ts)), dan chatbot otomatis memakai fallback lokal ([lib/chatbot.ts](lib/chatbot.ts)) bila AI service tidak aktif. |
| **Pengalaman Pengguna** | Antarmuka responsif & identitas desain jelas | Tata letak responsif Mobile/Tablet/Desktop di [styles/public.css](styles/public.css) & [styles/responsive.css](styles/responsive.css) mengikuti sistem desain di [DESIGN.md](DESIGN.md). |
| **Kolaborasi & Distribusi** | Kontrak API dengan tim Gen AI | Endpoint & payload kontrak didokumentasikan di [ai-service/README.md](ai-service/README.md) dan tipe `ChatbotEngineResponse` di [lib/server/chatbot.ts](lib/server/chatbot.ts). |
