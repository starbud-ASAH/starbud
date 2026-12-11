# 1. List Tugas: Front End and Back End (Full-stack)

## Kriteria Utama Aplikasi
- [ ] Aplikasi menyelesaikan satu permasalahan UMKM yang jelas, dengan sasaran pengguna yang dapat diidentifikasi.
- [ ] Aplikasi menyediakan minimal 2 fitur utama yang menyelesaikan permasalahan UMKM sasaran.
- [ ] Aplikasi merespons aksi pengguna dengan hasil yang sesuai dengan input yang diberikan.
- [ ] Aplikasi memberikan umpan balik yang jelas atas setiap aksi pengguna, seperti tanda berhasil, gagal, atau sedang diproses.
- [ ] Aplikasi dapat digunakan oleh pelaku UMKM secara mudah, dengan panduan yang jelas dan membantu pengguna.
- [ ] Aplikasi dapat dibuka dan digunakan melalui browser, termasuk di ponsel, tanpa perlu instalasi atau menjalankan kode secara lokal.

## Tindakan yang Dilarang
* ❌ Menampilkan fitur utama yang belum berfungsi, seperti tombol tanpa aksi atau halaman "segera hadir".
* ❌ Membagikan kata sandi, kunci akses, atau informasi rahasia lainnya di berkas yang dapat dilihat publik.
* ❌ Menggunakan data pribadi nyata pelaku UMKM atau pelanggan tanpa izin, termasuk di video demo dan repositori.

---

# 2. Side Quest (Checklist Optional, Nilai Tambah)

Tingkatkan kualitas proyek dan dapatkan nilai tambah dengan mengimplementasikan rekomendasi berikut:

## Front-End dan Back-End

### Arsitektur & Teknologi
- [ ] Membangun aplikasi web dengan arsitektur *decoupled* (Frontend dan Backend terpisah) yang saling terhubung melalui *Networking Calls* (`Fetch`/`Axios`).
- [ ] Menggunakan *module bundler* (seperti Vite, Webpack, dsb.) untuk membangun proyek Frontend.
- [ ] Menggunakan *CSS Framework* (Bootstrap atau Tailwind CSS) dan *Modern UI Components* (Radix UI, Shadcn UI, TamaGui, MUI, atau UntitledUI).
- [ ] Menggunakan *HTTP Library* (Axios) untuk manajemen *networking calls*.

### Integrasi & Data
- [ ] Menyediakan mekanisme penyimpanan data secara *persistent*.
- [ ] Membangun RESTful API menggunakan Express Framework untuk melayani kebutuhan data Frontend dengan URL yang mengikuti *standard convention* (misal: `/api/v1/resource`).
- [ ] Menyimpan riwayat hasil inferensi (keputusan) layanan Gen AI ke database.
- [ ] Mengintegrasikan layanan tim Gen AI dan hasil tim Data Science sebagai fitur utama aplikasi melalui mekanisme berikut:
  - [ ] **Back-End:** Menjadi penghubung antara aplikasi dan layanan model tim Gen AI. Frontend tidak memanggil layanan tersebut secara langsung, sehingga API key dan URL layanan tetap aman di sisi server.
  - [ ] **Front-End:** Menampilkan hasil tim Data Science di aplikasi web, baik berupa dasbor, hasil prediksi, maupun rekomendasi, pada fitur yang relevan dan mudah dipahami pelaku UMKM.

### Keandalan
- [x] Menerapkan validasi data menggunakan *Schema Validation* (seperti Joi) untuk menjaga kualitas data yang diterima.
- [x] Menangani kegagalan yang terjadi, baik dari aplikasi sendiri (seperti server tidak merespons, koneksi terputus, atau data gagal dimuat) maupun dari layanan tim Gen AI dan Data Science, dengan pesan yang jelas sehingga aplikasi tetap bisa dipakai.

### Pengalaman Pengguna
- [ ] Membuat *App Mockup* sebagai representasi visual desain sebelum memulai pengembangan.
- [ ] Membangun antarmuka yang responsif untuk berbagai ukuran layar (Mobile, Tablet, Desktop) dengan keputusan desain yang dapat dipertanggungjawabkan, seperti pemilihan warna, tipografi, dan tata letak yang mencerminkan identitas solusi yang dibangun, bukan sekadar mengikuti tampilan template umum.

### Kolaborasi & Distribusi
- [ ] Mendokumentasikan seluruh perubahan kode menggunakan Git dan mengelolanya di platform GitHub.
- [ ] Menyepakati kontrak API atau format data dengan tim Gen AI dan Data Science sebelum pengembangan.
- [ ] Mendistribusikan (*deploy*) aplikasi web ke layanan gratis atau *free tier* (seperti GitHub Pages, Netlify, Vercel, Firebase, AWS Free Tier, Render, Neon, Cloudflare Pages).