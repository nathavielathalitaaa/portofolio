# Portofolio 3D Interaktif — Nathaviela Thalita Kirana

Website portofolio 3D interaktif milik **Nathaviela Thalita Kirana**, dibangun dengan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **`@chibi3d/runtime` (Three.js)**, **`next-intl` (Bilingual ID & EN)**, serta **Supabase CMS** (`/admin`) yang siap dideploy ke **Vercel**.

---

## Fitur Utama

- **Keyboard 3D Interaktif (`/`)**: Menggunakan `@chibi3d/runtime` dan Three.js dengan keycap dinamis sesuai daftar skill dari database, animasi GSAP + Motion, smooth scroll Lenis, serta latar belakang partikel kosmik (mode gelap & terang).
- **Bilingual Penuh (`ID | EN`)**: Didukung oleh `next-intl` (cookie `NEXT_LOCALE`) untuk seluruh teks UI statis (`messages/id.json`, `messages/en.json`) maupun konten dinamis dari Supabase dengan fallback otomatis.
- **Refleksi Semester 2 Terintegrasi (`/semester-2`)**: 7 bagian refleksi lengkap (Identitas & progres, Refleksi Umum, Grafik Capaian Karakter Recharts S1 vs S2, Tantangan & Pembelajaran, Portofolio Lomba dengan filter kategori, Galeri DTP foto/video dengan lightbox, dan Kesan & Pesan interaktif), serta tautan eksternal untuk **Refleksi Semester 1**.
- **Panel Admin CMS (`/admin`)**: Dashboard berbasis Supabase Auth + verifikasi `ADMIN_EMAIL` untuk mengelola Profil & Sosial, Skills 3D, Pengalaman, Proyek, Refleksi Semester 2, dan Kotak Masuk secara langsung tanpa redeploy, lengkap dengan upload media langsung (>4.5 MB aman di Vercel via Signed Upload URL).
- **Graceful Fallback**: Tetap berjalan penuh menggunakan data bawaan (`src/data/defaults.ts`) apabila environment variable Supabase atau Resend belum diisi saat development lokal.

---

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Tanpa konfigurasi Supabase, seluruh halaman (`/`, `/semester-2`, `/admin/login`) tetap berjalan aman dengan data default.

### Script Verifikasi

```bash
npm test          # Menjalankan unit & contract tests (Vitest)
npm run typecheck # Memeriksa tipe TypeScript (tsc --noEmit)
npm run lint      # Memeriksa ESLint (Next.js core-web-vitals + TypeScript)
npm run build     # Build produksi Next.js 16
```

---

## Panduan Setup Supabase & Vercel

### 1. Buat Project Supabase
1. Daftar atau masuk ke [Supabase](https://supabase.com) dan buat project baru (tier gratis sudah mencukupi).
2. Buka **SQL Editor** di dashboard Supabase, lalu jalankan isi file:
   - `supabase/schema.sql` (membuat 6 tabel dengan Row-Level Security, kebijakan baca publik, serta bucket Storage `portfolio-media` dengan batas 50 MB).
   - `supabase/seed.sql` (mengisi data awal lengkap milik Nathaviela dalam bahasa Indonesia & Inggris).

### 2. Buat Akun Admin di Supabase Auth
1. Di dashboard Supabase, buka **Authentication → Users → Add user → Create new user**.
2. Masukkan email dan kata sandi yang akan digunakan untuk login di `/admin/login` (pendaftaran publik dinonaktifkan di UI).
3. Catat alamat email tersebut — nilai yang **sama persis** wajib diisi ke environment variable `ADMIN_EMAIL`.

### 3. Pastikan Storage Bucket `portfolio-media` Tersedia
`supabase/schema.sql` sudah otomatis membuat bucket `portfolio-media` (public read, max 50 MB untuk gambar & video MP4/WebM). Pastikan di menu **Storage** bucket `portfolio-media` sudah muncul.

### 4. Konfigurasi Environment Variables di `.env.local` & Vercel
Salin dari `.env.example` dan isi nilai dari **Supabase Project Settings → API**:

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Ya (untuk CMS) | URL project Supabase (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya (untuk CMS) | `anon` / `public` key Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya (untuk CMS) | `service_role` key Supabase (hanya dipakai di server) |
| `ADMIN_EMAIL` | Ya (untuk CMS) | Email akun admin Supabase Auth yang diizinkan mengakses `/admin` |
| `RESEND_API_KEY` | Opsional | API key Resend jika ingin pesan dari formulir kontak juga diteruskan ke email |
| `NEXT_PUBLIC_SITE_URL` | Opsional | URL produksi Vercel (mis. `https://nathaviela.vercel.app`) untuk SEO & `sitemap.xml` |

### 5. Deploy ke Vercel
1. Hubungkan repositori GitHub ini ke [Vercel](https://vercel.com).
2. Tambahkan seluruh environment variables di atas pada **Project Settings → Environment Variables**.
3. Klik **Deploy**. Setiap perubahan konten di `/admin` akan langsung memperbarui halaman publik melalui `revalidatePath`.

---

## Atribusi & Lisensi

- Desain visual, tata letak 3D interactive keyboard, dan struktur tema kosmik diadaptasi dari **[Naresh-Khatri/3d-portfolio](https://github.com/Naresh-Khatri/3d-portfolio)** yang dirilis di bawah **Lisensi MIT**.
- Seluruh konten pribadi, data proyek, karya lomba, dokumentasi Semester 2, dan aset media adalah milik **Nathaviela Thalita Kirana**.
