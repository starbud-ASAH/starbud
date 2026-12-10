# Starbud

Website Warkop Starbud (Next.js App Router) dengan API internal memakai Route
Handlers Next.js. Tidak ada lagi server Express terpisah.

## Menjalankan

```bash
npm install
npm run dev          # http://localhost:3000
```

Untuk menjalankan web + layanan chatbot FastAPI:

```bash
npm run dev:all
```

Perintah lain:

```bash
npm run build        # build produksi
npm run start        # jalankan hasil build
npm run lint         # ESLint
npm run typecheck    # cek TypeScript
npm run db:seed      # seed data Supabase
```

## Struktur backend

- `app/api/**/route.ts` — endpoint HTTP (publik, admin, auth, dashboard ticket).
- `lib/server/**` — logika server-only: env, Supabase admin, auth, validasi,
  rate limit, chatbot, media.
- `lib/repositories/**` — akses data Supabase yang dipakai route handlers.
- `lib/api/client.ts` — client API same-origin yang dipakai komponen web.

Autentikasi admin memakai Supabase Auth; sesi disimpan pada cookie httpOnly
`starbud_admin`. Endpoint admin berada di `/api/admin/*` dan wajib login.

## Migrasi Supabase berita

Tabel berita ditambahkan oleh `supabase/migrations/20261210000000_create_berita_table.sql`.
Terapkan migrasi dari root proyek:

```bash
npx supabase db push
```

Jika memakai Supabase Dashboard, jalankan isi file migrasi tersebut di SQL Editor
setelah migrasi CMS sebelumnya. Pengunjung hanya dapat membaca berita berstatus
`published`.
