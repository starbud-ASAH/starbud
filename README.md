# Warkop Starbud — Website Profil & Asisten AI UMKM

## 1. Tentang Proyek

**Warkop Starbud** adalah aplikasi web untuk **Warkop Starbud Citra Niaga, Samarinda** (UMKM kedai kopi kayu bakar).

- **Masalah UMKM:** Pelanggan sering kesulitan melihat daftar menu terbaru beserta varian/harganya secara online dan menanyakan rekomendasi kopi di luar jam operasional, sementara pengelola kesulitan memperbarui konten promo/menu dan membuat ide konten promosi.
- **Solusi:** Website publik yang informatif dengan **Chatbot AI** interaktif untuk pelanggan, serta **Panel Admin (CMS)** untuk pengelola agar mudah memperbarui menu, berita, galeri, membuat ide konten promosi AI, dan memantau analisis produk.

### Fitur Utama
1. **Website Publik & Katalog Menu Interaktif:** Beranda, daftar menu dengan varian & harga dinamis, cerita usaha, galeri, berita, lokasi, dan FAQ.
2. **Chatbot AI Pelanggan:** Tanya jawab seputar menu, jam buka, lokasi, dan rekomendasi kopi berbasis Hybrid FAISS RAG.
3. **Panel Admin (CMS):** Login admin, kelola menu, berita, galeri, konten beranda, serta pengaturan situs.
4. **Generator Ide Konten AI:** Membuat ide caption/konten promosi dari foto produk menggunakan layanan AI.
5. **Analisis Produk & Penjualan:** Dasbor analitik Data Science untuk memantau performa produk.

---

## 2. Tech Stack (Sederhana)

| Bagian | Teknologi | Fungsi |
|---|---|---|
| **Frontend** | Next.js 16 (React, TypeScript), Tailwind CSS, Radix UI, Axios | Antarmuka publik & panel admin (decoupled, port `3000`) |
| **Backend** | Express.js (TypeScript), Zod, JWT / httpOnly Cookie | REST API (`/api/v1/*`), validasi input, autentikasi, penghubung ke AI & DB (port `4000`) |
| **AI Service** | Python FastAPI, FAISS, Sentence-Transformers, Scikit-learn, Gemini API | Chatbot RAG, klasifikasi intent, analisis sentimen, generator konten (port `8000`) |
| **Database & Storage** | Supabase (PostgreSQL & Storage) | Penyimpanan data menu, berita, galeri, log aktivitas, dan gambar |
| **Data Science Dashboard** | Streamlit | Dasbor analisis produk & dinamika penjualan |

---

## 3. Cara Menjalankan Proyek

### A. Instalasi Awal
```bash
npm install                  # install orkestrator root
npm --prefix frontend install
npm --prefix backend install
npm run ai:setup             # buat ai-service/.venv & install dependencies Python
npm run ai:check             # cek kelengkapan model AI
```

### B. Konfigurasi Environment
Salin file contoh environment di masing-masing folder:
- `frontend/.env.example` → `frontend/.env.local`
- `backend/.env.example` → `backend/.env`
- `ai-service/.env.example` → `ai-service/.env`

### C. Menjalankan Semua Layanan
```bash
npm run dev:all
```
Layanan akan berjalan bersamaan:
- **Frontend (Next.js):** `http://localhost:3000`
- **Backend (Express):** `http://127.0.0.1:4000`
- **AI Service (FastAPI):** `http://127.0.0.1:8000`

### D. Perintah Tambahan
```bash
npm run typecheck    # cek TypeScript
npm run lint         # cek ESLint
npm run build        # build produksi Next.js
npm run db:seed      # isi data awal ke Supabase
npx supabase db push # jalankan migrasi database
```

---

## 4. Tabel Pengujian Fitur (Black-Box Testing)

Tabel berikut digunakan sebagai panduan pengujian dan **daftar lampiran screenshot (SS)** dokumentasi:

| No | Fitur | Skenario Pengujian | Input / Aksi | Hasil yang Diharapkan | Status | Lampiran Screenshot |
|---|---|---|---|---|---|---|
| 1 | **Halaman Publik & Menu** | Pengunjung membuka beranda dan melihat katalog menu | Buka `/` dan `/menu`, klik kategori atau varian menu | Halaman tampil rapi, daftar menu & harga dinamis muncul sesuai data database | Pass | `tampilan beranda`, `Tampilan Menu` |
| 2 | **Chatbot AI (Normal & Out-of-Scope)** | Pengunjung menanyakan rekomendasi menu & pertanyaan di luar topik | Ketik pertanyaan menu lalu kirim; coba pertanyaan di luar topik kedai | Chatbot membalas rekomendasi relevan, serta menolak/mengarahkan pertanyaan di luar scope | Pass | `Tampilan Chatbot`, `Tampilan respon chatbot pertanyaan diluar scope` |
| 3 | **Login Admin** | Pengelola login dengan kredensial valid & tidak valid | 1) Input kredensial salah<br>2) Input kredensial admin valid | 1) Muncul pesan gagal login<br>2) Berhasil masuk ke dashboard `/admin` | Pass | `login gagal`, `login berhasil` |
| 4 | **CMS Kelola Berita, Cerita & Galeri** | Admin menambah/mengubah berita, cerita kopi, dan galeri | Isi form di `/admin` lalu simpan, kemudian cek halaman publik | Muncul notifikasi berhasil dan perubahan langsung tampil di halaman publik | Pass | `tampilan fitur tambah berita`, `tampilan berita berhasil terbarui`, `tampilan berita bertambah di halaman publik`, `tampilan berhasil memodifikasi halaman cerita kopi`, `tampilan berhasil memodifikasi tampialn galeri pengunjung` |
| 5 | **Validasi Input Backend (Zod)** | Mengirim data tidak valid (field kosong, harga negatif, format file salah) | Kosongkan field wajib, isi harga negatif di menu, atau upload file salah format | Backend (Zod) menolak dengan pesan error yang jelas di UI | Pass | `Eror handling pada field wajib (zod)`, `tampilan halaman menu ketika input harga negatif`, `tampilan ketika input file yang tidak sesuai format` |
| 6 | **Generator Ide Konten AI** | Admin membuat ide konten promosi & uji saat offline | Upload gambar produk di `/admin/ai` lalu Generate (kondisi normal & offline) | Saat online hasil ide konten tampil; saat offline muncul pesan error jaringan yang jelas | Pass | `tampilan berhasil generate ide konten`, `tampilan eror tidak ada internet generate ide konten` |
| 7 | **Analisis Produk (Dashboard)** | Admin membuka halaman statistik penjualan (loading, normal, & offline) | Buka `/admin/stat` pada kondisi normal dan offline | Menampilkan state loading, lalu grafik dashboard Streamlit; saat offline muncul pesan error | Pass | `tampilan saat load dashboard analisis produk`, `tampilan berhasil menampilkan dashboard streamlit`, `tampilan saat tidak ada internet pada analisis produk` |
| 8 | **Responsivitas Mobile** | Mengakses aplikasi melalui browser ponsel / mode mobile | Buka URL publik di HP atau Chrome DevTools (Mobile view) | Tata letak rapi, teks terbaca, menu & chatbot tetap mudah digunakan | Pass | `tampilan responsif pengunjung`, `tampilan responsif admin` |

---

## 5. Pemenuhan Main Quest & Side Quest

### A. Main Quest (Checklist Wajib)

| No | Kriteria Main Quest | Status | Bukti Implementasi |
|---|---|---|---|
| 1 | Menyelesaikan satu masalah UMKM yang jelas untuk pengguna spesifik | **Terpenuhi** | Website & CMS khusus untuk **Warkop Starbud Citra Niaga, Samarinda** (pengunjung & pengelola kedai). |
| 2 | Memiliki minimal 2 fitur utama yang menjawab masalah tersebut | **Terpenuhi** | Katalog Menu Interaktif, Chatbot AI, Panel Admin CMS, Generator Ide Konten AI, dan Analisis Produk. |
| 3 | Memberikan hasil yang sesuai dengan aksi atau input pengguna | **Terpenuhi** | Filter/varian menu, jawaban chatbot sesuai pertanyaan, CRUD CMS tersimpan & tampil di publik, hasil ide konten sesuai gambar. |
| 4 | Memberi tanda yang jelas saat aksi berhasil, gagal, atau sedang diproses | **Terpenuhi** | Indikator loading, notifikasi sukses/gagal (`AdminNotice`, `ApiRequestError`), dan pesan error validasi di UI. |
| 5 | Mudah digunakan pelaku UMKM dengan panduan yang jelas | **Terpenuhi** | Antarmuka bahasa Indonesia yang sederhana, navigasi jelas di panel admin, dan panduan di `README.md`. |
| 6 | Dapat diakses publik secara online melalui browser, termasuk di ponsel | **Terpenuhi** | Di-deploy online (Vercel) dengan tata letak responsif untuk desktop dan ponsel (`responsive.css`). |
| 7 | Mematuhi larangan (tanpa fitur "segera hadir", tanpa bocor kredensial, tanpa data pribadi nyata tanpa izin) | **Terpenuhi** | Seluruh fitur utama berfungsi, file `.env`/`.env.local` di-ignore di `.gitignore`, dan tidak ada data pribadi sensitif di repo. |

### B. Side Quest (Checklist Teknis)

| Kategori | Status | Poin Side Quest | Bukti di Proyek |
|---|---|---|---|
| **Arsitektur & Teknologi** | TRUE | Front-end dan Back-end dibangun terpisah (*decoupled*) dan terhubung via *networking call* | `frontend/` (Next.js `:3000`) terpisah dari `backend/` (Express `:4000`) di `backend/src/index.ts`. |
| **Arsitektur & Teknologi** | TRUE | Front-end dibangun dengan *module bundler* | Next.js 16 dengan Turbopack / Webpack di `frontend/next.config.ts`. |
| **Arsitektur & Teknologi** | TRUE | Back-end dibangun dengan Express dan URL API sesuai konvensi (`/api/v1/resource`) | Router Express di `backend/src/index.ts` melayani `/api/v1/auth/*`, `/api/v1/menus`, `/api/v1/news`, `/api/v1/galleries`, dll. |
| **Arsitektur & Teknologi** | TRUE | Antarmuka menggunakan CSS framework dan UI component modern | Tailwind CSS v4 (`frontend/src/app/globals.css`) + `@radix-ui/react-dialog`. |
| **Arsitektur & Teknologi** | TRUE | *Networking calls* menggunakan Axios | Instance `axios` (`withCredentials: true`) di `frontend/src/lib/api/client.ts`. |
| **Integrasi & Data** | TRUE | Data tersimpan secara persisten | Supabase PostgreSQL & Storage melalui `backend/src/models/*` dan `supabase/migrations/*`. |
| **Integrasi & Data** | TRUE | Layanan Gen AI diakses melalui Backend, bukan langsung dari Frontend | `backend/src/services/chatbot.ts` & `backend/src/services/ai-content.ts` memanggil FastAPI dari sisi server. |
| **Integrasi & Data** | TRUE | Hasil tim Data Science (dasbor, prediksi, rekomendasi) tampil pada fitur relevan | Dasbor analitik produk tampil di `frontend/src/app/admin/(panel)/stat/page.tsx` & rekomendasi menu di Chatbot. |
| **Integrasi & Data** | TRUE | Riwayat hasil layanan Gen AI tersimpan di database | Tersimpan di Supabase (`chatbot_inference_logs` & arsip ide konten) — lihat Lampiran 6.2. |
| **Keandalan** | TRUE | Backend memvalidasi data menggunakan *schema validation* | Validasi payload menggunakan **Zod** di `backend/src/schemas/schemas.ts`. |
| **Keandalan** | TRUE | Menangani kegagalan aplikasi maupun layanan Gen AI & Data Science dengan pesan jelas | `ApiRequestError` di `frontend/src/lib/api/client.ts` dan fallback lokal di `frontend/src/lib/chatbot.ts`. |
| **Pengalaman Pengguna** | TRUE | Mockup dibuat sebelum pengembangan | Pedoman desain dan struktur UI didokumentasikan di `DESIGN.md`. |
| **Pengalaman Pengguna** | TRUE | Antarmuka responsif dengan keputusan desain jelas | Tata letak responsif di `frontend/src/styles/public.css` & `frontend/src/styles/responsive.css`. |
| **Kolaborasi & Distribusi** | TRUE | Riwayat kode dikelola dengan Git dan GitHub | Repositori GitHub `naylacamelia/starbud`. |
| **Kolaborasi & Distribusi** | TRUE | Kontrak API disepakati dengan tim Gen AI dan Data Science sebelum pengembangan | Kontrak endpoint & payload di `ai-service/README.md` dan `ChatbotEngineResponse` di `backend/src/services/chatbot.ts`. |
| **Kolaborasi & Distribusi** | TRUE | Aplikasi di-deploy ke layanan gratis / *free tier* | Frontend & Backend di-deploy di **Vercel** (free tier) dan database di **Supabase** (free tier). |








---

## 6. Lampiran Dokumentasi

### 6.1 Lampiran Pengujian Fitur (Black-Box Testing)

<details>
<summary>Klik untuk melihat seluruh screenshot pengujian fitur</summary>

**1. Tampilan Beranda**  
<img width="1920" height="1080" alt="tampilan beranda" src="https://github.com/user-attachments/assets/3426f227-bfe1-4287-9f7f-6fc88949563a" />

**2. Tampilan Menu Publik**  
<img width="1920" height="1020" alt="Tampilan Menu" src="https://github.com/user-attachments/assets/11dd2a2c-e0ae-4546-9442-4bea1ca85dfc" />

**3. Tampilan Chatbot AI**  
<img width="1920" height="1020" alt="Tampilan Chatbot" src="https://github.com/user-attachments/assets/70af1c9b-5c2e-4108-89c5-0333baf5d69a" />

**4. Respon Chatbot untuk Pertanyaan di Luar Scope**  
<img width="1911" height="1078" alt="Tampilan respon chatbot pertanyaan diluar scope" src="https://github.com/user-attachments/assets/f3309f99-8c38-4a5f-af19-eb11dd37bfc2" />

**5. Login Admin Gagal**  
<img width="1917" height="1078" alt="login gagal" src="https://github.com/user-attachments/assets/5ba3984b-938e-4ce8-bd1c-11102826b369" />

**6. Login Admin Berhasil**  
<img width="1917" height="1078" alt="login berhasil" src="https://github.com/user-attachments/assets/0996ed9c-4f11-422e-9ac0-5b224346d1a7" />

**7. Fitur Tambah Berita (Admin)**  
<img width="1917" height="1078" alt="tampilan fitur tambah berita" src="https://github.com/user-attachments/assets/42d6a9e3-1550-4096-8022-65ad5442c01a" />

**8. Berita Berhasil Terbarui (Admin - 1)**  
<img width="1917" height="1078" alt="tampilan berita berhasil terbarui" src="https://github.com/user-attachments/assets/cbc7a0ca-1e09-4210-9005-76281a1f6d82" />

**9. Berita Berhasil Terbarui (Admin - 2)**  
<img width="1917" height="1078" alt="tampilan berita berhasil terbarui" src="https://github.com/user-attachments/assets/59ad1015-54b9-4c86-9acd-5f0d388f30d6" />

**10. Berita Bertambah di Halaman Publik**  
<img width="1917" height="1078" alt="tampilan berita bertambah di halaman publik" src="https://github.com/user-attachments/assets/694ba358-95b9-4b40-ae3a-0065fa078a4e" />

**11. Modifikasi Halaman Cerita Kopi Berhasil**  
<img width="1917" height="1078" alt="tampilan berhasil memodifikasi halaman cerita kopi" src="https://github.com/user-attachments/assets/bd7f5875-452a-487a-a7e4-e2505e0c3145" />

**12. Modifikasi Tampilan Galeri Pengunjung Berhasil**  
<img width="1917" height="1078" alt="tampilan berhasil memodifikasi tampialn galeri pengunjung" src="https://github.com/user-attachments/assets/5303eb14-daca-439c-9970-d0d5c841875e" />

**13. Error Handling pada Field Wajib (Validasi Zod)**  
<img width="1917" height="1078" alt="Eror handling pada field wajib (zod)" src="https://github.com/user-attachments/assets/3709e2cb-085d-40e5-b03a-ed752673b08c" />

**14. Validasi Menu Ketika Input Harga Negatif**  
<img width="1917" height="1078" alt="tampilan halaman menu ketika input harga negatif" src="https://github.com/user-attachments/assets/598a1952-e297-4fff-8006-4d48171c5a4e" />

**15. Validasi Ketika Input File Tidak Sesuai Format**  
<img width="1917" height="1078" alt="tampilan ketika input file yang tidak sesuai format" src="https://github.com/user-attachments/assets/ab5eb3ba-f684-4892-b6d4-812ccb13fc4c" />

**16. Berhasil Generate Ide Konten AI**  
<img width="1917" height="1078" alt="tampilan berhasil generate ide konten" src="https://github.com/user-attachments/assets/0b55414f-5a2a-4f0f-86a9-f30179847207" />

**17. Error Tidak Ada Internet saat Generate Ide Konten**  
<img width="1917" height="1078" alt="tampilan eror tidak ada internet generate ide konten" src="https://github.com/user-attachments/assets/fe7e7297-5d92-4157-910a-489d8361442d" />

**18. Status Loading Dashboard Analisis Produk**  
<img width="1917" height="1078" alt="tampilan saat load dashboard analisis produk" src="https://github.com/user-attachments/assets/51eb6c70-3838-4820-9d12-41d23dda9255" />

**19. Berhasil Menampilkan Dashboard Analisis Produk (Streamlit)**  
<img width="1917" height="1078" alt="tampilan berhasil menampilkan dashboard streamlit" src="https://github.com/user-attachments/assets/92dd69f9-6022-49f4-aa90-f8dd4eb9bce2" />

**20. Error Tidak Ada Internet pada Analisis Produk**  
<img width="1917" height="1078" alt="tampilan saat tidak ada internet pada analisis produk" src="https://github.com/user-attachments/assets/6dc1f26b-9376-408e-85ad-9b23b47d6061" />

**21. Tampilan Responsif Halaman Pengunjung (Mobile)**  
<img width="1917" height="1078" alt="tampilan responsif pengunjung" src="https://github.com/user-attachments/assets/b35f22d3-c125-44d6-aa3e-d9596c907e0c" />

**22. Tampilan Responsif Halaman Admin (Mobile)**  
<img width="1917" height="1078" alt="tampilan responsif admin" src="https://github.com/user-attachments/assets/2e64f9b6-40e0-468e-a8f1-038d0aeef756" />

</details>

### 6.2 Lampiran Bukti Pemenuhan Quest

<details>
<summary>Klik untuk melihat seluruh screenshot bukti pemenuhan quest</summary>

**1. Arsitektur Decoupled (Frontend & Backend Terpisah)**  
<img width="350" height="567" alt="bukti decoupled" src="https://github.com/user-attachments/assets/3d78eb0d-346d-413a-ba9d-9775c9e2da96" />

**2. Penerapan Module Bundler (Webpack / Next.js)**  
<img width="1917" height="1078" alt="bukti menerapkan webpack" src="https://github.com/user-attachments/assets/b02c9672-d7d7-4f40-8ceb-cf1a5ba31dcd" />

**3. Penerapan HTTP Client Axios pada Kode**  
<img width="1458" height="1015" alt="bukti penerapan axios" src="https://github.com/user-attachments/assets/9582698e-1304-4357-bd77-098c465ded8d" />

**4. Networking Calls Menggunakan Axios (`/api/v1/*`)**  
<img width="1917" height="1078" alt="bukti axios networking calls" src="https://github.com/user-attachments/assets/24c44182-0ce7-4c47-9eb3-019b421cc6e4" />

**5. Penyimpanan Data Persisten (Supabase Database)**  
<img width="1845" height="1028" alt="bukti database presisten" src="https://github.com/user-attachments/assets/2c6028cc-f8a7-4921-998c-77776eda6c91" />

**6. Layanan Gen AI (Generate Konten) Diakses Lewat Backend**  
<img width="1917" height="1078" alt="bukti fitur ai diakses lewat backend (generate konten)" src="https://github.com/user-attachments/assets/d0a82b11-691a-4054-8438-9287340b73de" />

**7. Layanan Gen AI (Chatbot) Diakses Lewat Backend**  
<img width="1917" height="1078" alt="bukti fitur chatbot diakses lewat backend" src="https://github.com/user-attachments/assets/32a1a870-dcc3-4431-87a5-1f8a0c960f64" />

**8. Riwayat Hasil Gen AI (Ide Konten) Tersimpan di Database**  
<img width="1852" height="1035" alt="bukti hasil gen ai (ide konten) tersimpan di db" src="https://github.com/user-attachments/assets/2a2d45ac-7d08-4890-b18d-527f8cf917a0" />

**9. Riwayat Hasil Gen AI (Chatbot) Tersimpan di Database**  
<img width="1848" height="932" alt="bukti hasil gen ai tersimpan di db (chatbot)" src="https://github.com/user-attachments/assets/b60b7e97-927f-4f96-80b6-77002e98c85c" />

**10. Prototype / Mockup Tampilan di Figma**  
<img width="1600" height="776" alt="bukti membuat prototype tampialn di figma" src="https://github.com/user-attachments/assets/5b2f7e7d-8dce-4d5c-883f-0a49543675ac" />

**11. Pengelolaan Riwayat Kode dengan Git & GitHub**  
<img width="1842" height="907" alt="bukti penggunaan repo github" src="https://github.com/user-attachments/assets/8d08815b-8592-4561-a5ad-93bbe34a5bac" />

**12. Deployment Online di Layanan Free Tier (Vercel)**  
<img width="1827" height="917" alt="bukti deploy" src="https://github.com/user-attachments/assets/e4464713-d7f5-4712-a814-61bb27007fe4" />

</details>
