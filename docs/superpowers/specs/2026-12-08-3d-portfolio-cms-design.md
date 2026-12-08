# Design Spec: 3D Interactive Portfolio + Integrated Semester 2 + Supabase CMS

**Date:** 2026-12-08  
**Owner:** Nathaviela Thalita Kirana  
**Status:** Ready for User Approval (Builder Check Completed)

---

## 1. Intent & Why

Mengubah website portofolio Nathaviela saat ini (Vite + React + JS bergaya neo-brutalist scrapbook) agar memiliki tampilan, tata letak, animasi, dan pengalaman interaktif **identik** dengan [Naresh-Khatri/3d-portfolio](https://github.com/Naresh-Khatri/3d-portfolio) (Next.js 16 + TypeScript + keyboard 3D interaktif), dengan seluruh konten diganti menjadi milik Nathaviela.

Selain itu, portofolio harus:
1. Menyertakan **Refleksi Semester 2** sebagai bagian yang tidak terpisahkan dari identitas website (didesain ulang agar menyatu penuh dengan estetika 3D portfolio), sementara **Refleksi Semester 1** menjadi tautan langsung ke halaman luar (Gamma).
2. Memiliki **database dan panel admin** yang berjalan mulus di Vercel sehingga Nathaviela dapat memperbarui konten portofolio (profil, tombol skill 3D, pengalaman/pencapaian, proyek, kontak, dan data Refleksi Semester 2) kapan saja tanpa perlu mengedit kode atau melakukan deploy ulang.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Visual & Interactive Fidelity:** Halaman utama (`/`) mempertahankan estetika, tipografi (`Space Grotesk` + `Unbounded`), latar belakang partikel kosmik, dark/light mode, preloader, elastic cursor, header/menu full-screen, animasi GSAP + Motion, smooth scroll Lenis, dan **keyboard 3D interaktif** (`@chibi3d/runtime` + Three.js + React Three Fiber) identik dengan `Naresh-Khatri/3d-portfolio`.
- **100% Personal Content:** Seluruh teks, metadata SEO, skill keycaps, pengalaman/lomba, 5 prolalita@lalita-LOQ-15IRX9:~/Projects/Techcompfest-2027$ git branch --show-current
git log -1 --oneline
git remote -v
git status --short
feat/data-normalization
3ef5047 (HEAD -> feat/data-normalization) feat(ai): finalize P0 implementation and backend handoff docs
origin  https://github.com/Bluzee-igni/Techcompfest-2027.git (fetch)
origin  https://github.com/Bluzee-igni/Techcompfest-2027.git (push)
 M config/recommendation.php
 M resources/js/app.tsx
 M routes/web.php
?? app/Console/Commands/PreparePilotEvalDbCommand.php
?? app/Http/Controllers/PilotEvaluationController.php
?? app/Http/Middleware/EnforcePilotRespondentLock.php
?? notebooks/
?? resources/views/pilot-eval-facilitator.blade.php
?? resources/views/pilot-eval-respondent.blade.php
?? tests/Feature/PilotEvaluationHarnessTest.php
lalita@lalita-LOQ-15IRX9:~/Projects/Techcompfest-2027$ git push origin feat/data-normalization
Enumerating objects: 30, done.
Counting objects: 100% (30/30), done.
Delta compression using up to 16 threads
Compressing objects: 100% (16/16), done.
Writing objects: 100% (17/17), 28.87 KiB | 7.22 MiB/s, done.
Total 17 (delta 9), reused 0 (delta 0), pack-reused 0 (from 0)
remote: Resolving deltas: 100% (9/9), completed with 9 local objects.
To https://github.com/Bluzee-igni/Techcompfest-2027.git
   b8a5253..3ef5047  feat/data-normalization -> feat/data-normalization
lalita@lalita-LOQ-15IRX9:~/Projects/Techcompfest-2027$ yek utama (`DeployX HRIS`, `BQIS`, `DTP AI Object Detector`, `SIMORA`, `SahabatBuku`), tautan sosial, dan aset media diisi konten asli Nathaviela.
- **Semester 1 External Jump:** Navigasi Semester 1 langsung mengarah keluar (`target="_blank" rel="noopener noreferrer"`) ke `https://refleksi-siswa-zc2zpz1.gamma.site/nathaviela`.
- **Integrated Semester 2 Redesign (`/semester-2`):** Seluruh 7 bagian Refleksi Semester 2 tetap lengkap (identitas & progres, refleksi umum, grafik perbandingan karakter S1 vs S2, tantangan & solusi + skill dipelajari, 7 kompetisi, partisipasi COMPFEST + galeri DTP 11 foto/video, dan pesan interaktif untuk orang tua/wali kelas), didesain ulang menggunakan sistem visual 3D portfolio (dark/light mode, glassmorphism, partikel, tipografi, dan navigasi yang sama).
- **Bilingual (ID & EN) Across All Content:** Menggunakan modul open-source **`next-intl`** (lisensi MIT) dengan tombol switch bahasa `ID | EN` di Header. Seluruh teks UI statis (`messages/id.json` & `messages/en.json`) **dan** seluruh konten dinamis dari database (profil, deskripsi tombol keyboard 3D, pengalaman, proyek, serta Refleksi Semester 2) tersedia dalam dua bahasa (Indonesia & Inggris), dengan fallback otomatis jika salah satu bahasa belum diisi di `/admin`.
- **Live Editable Content on Vercel:** Database Supabase (Postgres + Auth + Storage) + halaman `/admin` untuk mengelola seluruh konten portofolio dan Semester 2 dalam dua bahasa secara live dengan on-demand revalidation di Vercel.
- **Graceful Local/Fallback Operation:** Jika environment variable Supabase belum diisi (misalnya saat dev lokal sebelum menghubungkan Supabase), web tetap berjalan penuh menggunakan data default milik Nathaviela tanpa error.

### Non-Goals
- **Multiplayer Realtime Server:** Server WebSocket terpisah (`NEXT_PUBLIC_WS_URL`) untuk kursor pengunjung lain dan live chat tidak di-host sebagai bagian dari proyek ini (fitur tetap opsional dan otomatis nonaktif bila `NEXT_PUBLIC_WS_URL` tidak disetel, sesuai perilaku repo asli).
- **Blog MDX System:** Artikel blog demo milik penulis asli (`src/content/blogs`) tidak dibawa; fokus pada portofolio, proyek, dan refleksi semester.
- **Multi-user / Role-based CMS:** Panel admin hanya untuk satu pemilik (Nathaviela), bukan CMS multi-editor dengan workflow approval.

### Anti-Goals (Failure Conditions)
- **Visual Mismatch on Semester 2:** Halaman `/semester-2` masih terlihat seperti tema scrapbook kertas/neo-brutalist lama yang bertabrakan dengan tema 3D portfolio.
- **Broken 3D Keyboard Scroll Choreography:** Menumpuk konten non-template ke halaman utama `/` sehingga timeline GSAP/scroll keyboard 3D rusak atau halaman utama terasa berat.
- **Hardcoded Residual Author Data:** Masih ada nama, email, link sosial, proyek, atau keycap default milik Naresh Khatri yang tersisa di tampilan publik atau metadata.
- **Unprotected Admin Mutations:** Siapa pun bisa mendaftar atau mengakses API admin dan mengubah konten portofolio tanpa otorisasi pemilik.

---

## 3. Constraints

- **Framework & Runtime:** Next.js `16.2.2` (App Router), React `19.2.4`, TypeScript `5`, Tailwind CSS `3.4.x`, Node.js `>=20.9.0` (lingkungan lokal menjalankan Node `v22.22.1`, menggunakan `npm` karena `pnpm` tidak terpasang secara default — `[Designer Call]`).
- **License & Attribution:** `Naresh-Khatri/3d-portfolio` berlisensi MIT. Lisensi MIT dipertahankan dan atribusi singkat yang menghargai pembuat template asli dicantumkan di footer/README.
- **Existing Assets:** Semua gambar dan video existing di `public/assets/` (`HRIS_SINERGI.png`, `BQIS.png`, `DTP_AI_OBJECTOR.png`, `SIMORA.png`, `SAHABATBUKU.png`, `profile.png`, `IDENTITAS_SEMESTER2.png`, foto lomba, `Compfest.png`, `DTP1`–`DTP11` foto/mp4, `about1`–`about5`, `smk_logo.svg`) harus tetap dipertahankan di `public/assets/` agar tidak ada media yang rusak.
- **Vercel Deployment:** Aplikasi harus build bersih dengan `next build`, `eslint`, dan `tsc --noEmit`, dan siap di-deploy ke Vercel dengan setup env var minimal (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, dan opsional `RESEND_API_KEY`).
- **3D Keyboard Asset Contract:** Keyboard 3D bergantung pada `public/assets/keyboard/keycaps.glb` dan ikon SVG keycap di `public/assets/keyboard/logos/` (atau URL SVG valid yang bisa dimuat tekstur). Jumlah skill keycap harus antara 1–96 dengan nama unik (`createKeyboardScene` contract, default 6 kolom).

---

## 4. Approaches Considered

| Pendekatan | Ringkasan | Trade-off | Keputusan |
|---|---|---|---|
| **Opsi 1: Next.js 16 + Supabase (Postgres, Auth, Storage) + `/admin` custom, Semester 2 di `/semester-2` yang didesain ulang serasi 100%** | Homepage `/` menjaga urutan & koreografi 3D keyboard persis template asli; `/semester-2` menyatu secara visual dengan tema 3D; Semester 1 link keluar ke Gamma; Supabase + `/admin` custom berbahasa Indonesia mengelola seluruh konten. | Menjaga fidelitas visual & performa 3D homepage, kontrol penuh atas editor keycap 3D & grafik karakter Semester 2. Butuh 1x setup project Supabase gratis + copy env var ke Vercel. | **Dipilih oleh User** |
| **Opsi 2: Semua 7 bagian Semester 2 dimasukkan langsung ke homepage `/`** | Konten Semester 2 ditumpuk di bawah Projects/Contact di halaman utama yang sama. | Tanpa pindah route, tetapi merusak proporsi & scroll choreography GSAP keyboard 3D serta membebani initial load (Three.js + Recharts + 11 foto/video DTP sekaligus). | Ditolak |
| **Opsi 3: Next.js 16 + Sanity CMS** | Memakai Sanity Studio (`/studio`) menggantikan Supabase + `/admin` custom. | Studio siap pakai, tetapi butuh akun terpisah di luar database SQL, UI berbahasa Inggris/generik, dan kurang pas untuk editor khusus keycap 3D dan tabel nilai karakter Semester 2. | Ditolak |

---

## 5. User Decisions vs. Designer Calls

### Decided Explicitly by User
- Framework mengikuti repo GitHub target (**Next.js 16 + TypeScript**).
- Tampilan halaman utama benar-benar mengikuti `Naresh-Khatri/3d-portfolio`, hanya berbeda di bagian isi.
- **Semester 1** membuka halaman luar (external link ke Gamma, bukan halaman internal).
- **Semester 2** diubah agar tidak terpisahkan dari tema portofolio (Opsi 1: rute `/semester-2` terintegrasi penuh dengan tema & navigasi 3D portfolio).
- **Dua bahasa (ID & EN)** memakai modul open-source yang berlaku di seluruh konten (UI + konten dinamis).
- Menggunakan **database + fitur edit konten portofolio** yang berjalan di **Vercel** (pilihan teknologi database diserahkan ke kami → **Supabase**).

### Designer Calls (Explicitly Proposed for Review)
1. **Package Manager (`[Designer Call]`):** Menggunakan `npm` (dengan `package-lock.json`) alih-alih `pnpm`, karena lingkungan lokal menggunakan Node 22 + `npm` dan Vercel mendukung keduanya otomatis.
2. **i18n Library & Locale Routing (`[Designer Call]`):** Menggunakan **`next-intl`** (open-source MIT, standar resmi Next.js App Router) dengan mode **cookie-based locale (`NEXT_LOCALE`, default `id`, toggle instan `ID | EN` di Header)** tanpa mengubah struktur URL (`/` dan `/semester-2` tetap bersih). Konten dinamis di Supabase menyimpan objek bilingual `{ "id": "...", "en": "..." }` dengan fallback otomatis ke bahasa yang terisi agar tidak pernah tampil kosong.
3. **Database Stack (`[Designer Call]`):** **Supabase** (Postgres + Supabase Auth + Supabase Storage) dengan fallback otomatis ke data default lokal (`src/data/defaults.ts`) saat env var belum disetel.
4. **Admin Authorization (`[Designer Call]`):** Login menggunakan Supabase Auth (Email + Password) di `/admin/login`. Di sisi server (Server Actions / Route Handlers), email user yang login diverifikasi ketat terhadap `process.env.ADMIN_EMAIL` (case-insensitive) sebelum melakukan write ke database menggunakan service-role client. Pendaftaran publik (`signUp`) dinonaktifkan di UI.
5. **Contact Form Persistence & Anti-Spam (`[Designer Call]`):** Endpoint `POST /api/send` memvalidasi input via Zod + honeypot field tersembunyi, menerapkan rate-limit berbasis database (maksimal 5 pesan per `ip_hash` per 10 menit di kolom `contact_messages.ip_hash` sehingga tetap efektif di serverless Vercel tanpa layanan tambahan seperti Redis/Turnstile), lalu menyimpan pesan ke `contact_messages` lewat server-side service-role client (tanpa membuka policy `INSERT` publik di RLS), **dan** tetap mengirim email via Resend jika `RESEND_API_KEY` diisi. Jika keduanya belum diisi saat dev lokal, form menampilkan info fallback `mailto:`.
6. **Direct Signed Upload URL untuk Foto/Video > 4.5 MB (`[Designer Call]`):** Karena Vercel membatasi body request serverless maksimal 4.5 MB sementara foto resolusi tinggi (mis. `IDENTITAS_SEMESTER2.png` ~7.45 MB) dan video DTP (`.mp4`) bisa melebihi batas tersebut, upload media dari `/admin` menggunakan alur 2-langkah: `POST /api/admin/upload-url` memverifikasi session admin + `ADMIN_EMAIL`, memvalidasi ekstensi/MIME, lalu membuat **Signed Upload URL** Supabase Storage (`createSignedUploadUrl`, batas ukuran hingga 50 MB); browser kemudian mengunggah file langsung ke Supabase Storage memakai token tersebut. Bucket tetap terkunci dari write publik.
7. **Hero CTA Adaptation (`[Designer Call]`):** Di Hero section (yang di template asli punya tombol `Resume` + `Hire Me` + ikon sosial), tombol utama disesuaikan menjadi **Refleksi Semester 2** (dan/atau **Resume / CV** jika URL CV diisi di admin) dan CTA kontak (`#contact`) + ikon sosial (GitHub, LinkedIn, Instagram, WhatsApp), menjaga siluet & layout Hero tetap identik dengan aslinya.
8. **Navigation Menu (`[Designer Call]`):** Menu full-screen (`Header` → `Nav`) berisi tautan ke bagian utama (`Home`, `Skills`, `Experience`, `Projects`, `Contact`), `Refleksi Semester 2` (`/semester-2`), dan `Refleksi Semester 1 ↗` (`https://refleksi-siswa-zc2zpz1.gamma.site/nathaviela`, external new tab) — label otomatis mengikuti bahasa aktif `next-intl`. Panel admin diakses langsung lewat `/admin` agar tampilan publik tetap bersih.
9. **SiteFrame Chrome on `/admin` (`[Designer Call]`):** `SiteFrame` memperlakukan `/admin*` sebagai rute `bare` (tanpa Header publik, Footer publik, ElasticCursor, NyanCat, maupun 3D canvas) agar proses edit data cepat, fokus, dan ramah mobile/desktop.

---

## 6. Architecture & Data Model

### 6.1 Application Routes

```text
src/
├── i18n/
│   └── request.ts             # next-intl request config reading NEXT_LOCALE cookie ('id' | 'en')
├── messages/
│   ├── id.json                # Indonesian UI copy (homepage, nav, contact, semester-2, admin)
│   └── en.json                # English UI copy (homepage, nav, contact, semester-2, admin)
└── app/
    ├── layout.tsx             # Root layout: NextIntlClientProvider, Space Grotesk + Unbounded, Providers, SiteFrame
    ├── page.tsx               # Server Component: fetch bilingual portfolio data -> render 3D Homepage
    ├── semester-2/
    │   └── page.tsx           # Server Component: fetch bilingual portfolio & semester2 data -> Redesigned Semester 2
    ├── admin/
    │   ├── layout.tsx         # Admin shell + auth guard (redirects to /admin/login if unauthenticated/not admin)
    │   ├── login/page.tsx     # Supabase Auth email/password sign-in page
    │   └── page.tsx           # Tabbed bilingual CMS dashboard (ID/EN fields for Profil, Skills 3D, Experience, Projects, Semester 2, Pesan)
    ├── api/
    │   ├── locale/route.ts    # Sets NEXT_LOCALE cookie ('id' | 'en') cleanly
    │   ├── send/route.ts      # Contact form: Zod + honeypot + DB IP-hash rate limit + save to Supabase + optional Resend
    │   └── admin/
    │       └── upload-url/route.ts # Authenticated minting of Supabase Storage signed upload URL (supports >4.5 MB on Vercel)
    ├── robots.ts
    ├── sitemap.ts
    └── not-found.tsx
```

### 6.2 Dynamic Bilingual Data Flow (Server → Client + 3D Keyboard)

Di repo asli, `config`, `SKILLS`, `EXPERIENCE`, dan `projects` di-import statis dari `src/data/*`. Agar seluruhnya mendukung dua bahasa (`id` / `en`) sekaligus bisa diedit lewat Supabase:
- Helper `pickLocalized<T>(value: Localized<T> | T, locale: Locale): T` memilih field sesuai locale aktif (`id` atau `en`) dengan fallback otomatis ke bahasa lainnya jika kosong.
- `src/lib/portfolio-data.ts` (server-only) menyediakan `getPortfolioData(): Promise<RawPortfolioData>` yang membaca seluruh tabel dari Supabase secara paralel (`Promise.all`) dan melakukan fallback per-bagian ke `src/data/defaults.ts` bila Supabase tidak dikonfigurasi atau tabel kosong.
- `PortfolioProvider` (`src/contexts/portfolio-context.tsx`) menerima `rawData` dan membaca `locale` aktif dari `useLocale()` (`next-intl`), lalu mengekspos data yang sudah ter-lokalisasi ke `Header`, `Footer`, `HeroSection`, `SkillsSection`, `ExperienceSection`, `ProjectsSection`, `ContactSection`, `Semester2View`, serta `AnimatedBackground` → `KeyboardScene`.
- `KeyboardScene` menerima `skills` ter-lokalisasi dari `usePortfolio()` dan meneruskannya ke `createKeyboardScene(skills, 6)`. Ketika pengunjung mengklik toggle `ID | EN` di Header (yang menyimpan cookie `NEXT_LOCALE` via `POST /api/locale` + `router.refresh()`), seluruh teks UI, konten proyek/pengalaman, Refleksi Semester 2, **dan** deskripsi tombol di keyboard 3D langsung berganti bahasa.
- Setiap mutasi di `/admin` (via Next.js Server Actions di `src/app/admin/actions.ts`) memanggil `revalidatePath("/", "layout")` dan `revalidatePath("/semester-2")`.

### 6.3 Supabase Database Schema (`supabase/schema.sql`)

Kolom teks yang tampil ke pengunjung disimpan dengan dukungan bilingual `{ "id": "...", "en": "..." }` (atau `jsonb` terstruktur untuk array poin & section Semester 2) agar satu baris data langsung menyimpan kedua bahasa:

```sql
-- 1. Site Config (singleton id = 1)
create table if not exists public.site_config (
  id integer primary key default 1 check (id = 1),
  title jsonb not null default '{"id":"","en":""}'::jsonb,
  author text not null,
  author_first_name text not null,
  author_last_name text not null,
  tagline jsonb not null default '{"id":"","en":""}'::jsonb,
  description_short jsonb not null default '{"id":"","en":""}'::jsonb,
  description_long jsonb not null default '{"id":"","en":""}'::jsonb,
  email text not null,
  site_url text not null,
  resume_url text default '',
  semester1_url text not null,
  github_username text default '',
  github_repo text default '',
  social jsonb not null default '{}'::jsonb,
  keywords text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 2. Skills (3D Keyboard Keycaps)
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,          -- unique keycap name (e.g. 'python', 'laravel')
  label text not null,                -- display title (e.g. 'Python')
  short_description jsonb not null default '{"id":"","en":""}'::jsonb,
  color text not null default '#38bdf8',
  keyboard_color text not null default '#1e293b',
  icon text not null,                 -- devicon / local SVG / uploaded image URL
  keyboard_icon text default '',      -- optional dedicated SVG for 3D keycap face
  shortcut text default '',           -- optional KeyboardEvent.code (e.g. 'KeyP')
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Experiences / Achievements Timeline
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{"id":"","en":""}'::jsonb,
  company jsonb not null default '{"id":"","en":""}'::jsonb,
  periods jsonb not null default '[]'::jsonb, -- [{ "start": "2025", "end": "Present" }]
  description jsonb not null default '{"id":[],"en":[]}'::jsonb,
  skill_slugs text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Projects Showcase
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle jsonb not null default '{"id":"","en":""}'::jsonb,
  category jsonb not null default '{"id":"","en":""}'::jsonb,
  year text default '2026',
  role jsonb not null default '{"id":"","en":""}'::jsonb,
  summary jsonb not null default '{"id":"","en":""}'::jsonb,
  details jsonb not null default '{"id":[],"en":[]}'::jsonb,
  cover_image text not null,          -- local /assets/... or Supabase Storage URL
  gallery_images text[] not null default '{}',
  live_url text default '',
  github_url text default '',
  frontend_skills text[] not null default '{}',
  backend_skills text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 5. Semester 2 Reflection Sections (bilingual structured JSONB per section_key)
create table if not exists public.semester2_sections (
  section_key text primary key,       -- 'cover' | 'refleksi_umum' | 'capaian_karakter' | 'perbandingan_karakter' | 'tantangan_pembelajaran' | 'portofolio_lomba' | 'partisipasi' | 'dtp_gallery' | 'kesan_pesan'
  data jsonb not null default '{}'::jsonb, -- contains { "id": ..., "en": ... } for text fields + shared media/scores
  updated_at timestamptz not null default now()
);

-- 6. Contact Messages (Inbox)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  message text not null,
  ip_hash text not null default '',   -- SHA-256 hashed IP for serverless rate limiting
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_ip_created
  on public.contact_messages (ip_hash, created_at desc);
```

**Security & RLS:**
- RLS diaktifkan pada seluruh tabel.
- Policy `SELECT` publik hanya untuk `site_config`, `skills`, `experiences`, `projects`, `semester2_sections`.
- Tabel `contact_messages` **tidak memiliki policy publik sama sekali** (mencegah spam langsung via `NEXT_PUBLIC_SUPABASE_ANON_KEY`). `POST /api/send` menulis ke tabel ini memakai server-side `SUPABASE_SERVICE_ROLE_KEY` setelah lolos validasi Zod, cek honeypot, dan cek rate-limit DB (`count(ip_hash)` dalam 10 menit terakhir <= 5).
- Seluruh operasi tulis admin dilakukan melalui Next.js Server Actions / API route yang memverifikasi session Supabase Auth (`getUser()`) **dan** mencocokkan `user.email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()`, baru mengeksekusi query lewat server-side Supabase Service Role client.
- Storage bucket `portfolio-media`: publik hanya boleh baca (`SELECT`), dengan batas ukuran objek 50 MB dan whitelist MIME (`image/*`, `video/mp4`, `video/webm`). Upload hanya lewat signed upload URL yang diterbitkan `/api/admin/upload-url` setelah otorisasi admin, sehingga aman melewati batas 4.5 MB request body Vercel.

---

## 7. Content Mapping (Nathaviela's Initial Seed Data)

Semua data berikut menjadi `src/data/defaults.ts` sekaligus `supabase/seed.sql`:

1. **Profil (`site_config`):**
   - Nama: `Nathaviela Thalita Kirana` (Hero display: `Nathaviela` / `Thalita`)
   - Tagline: `AI Enthusiast & Web Developer`
   - Email: `heythismyword@gmail.com`
   - Sosial: GitHub (`nathavielathalitaaa`), LinkedIn (`nathaviela`), Instagram (`hey_nathaviela`), WhatsApp (`https://wa.me/6289530025707`)
   - Semester 1 URL: `https://refleksi-siswa-zc2zpz1.gamma.site/nathaviela`
2. **Skills 3D Keyboard (`skills` — 18 keycaps, 3 baris × 6 kolom `[Designer Call]`):**
   - Baris 1 (Web & Frontend): `React`, `Next.js`, `JavaScript`, `TypeScript`, `Tailwind CSS`, `HTML/CSS` (atau `Vite`)
   - Baris 2 (Backend & DB): `Laravel`, `PHP`, `FastAPI`, `Flask`, `MySQL`, `PostgreSQL`
   - Baris 3 (AI, Data & Tools): `Python`, `YOLOv8`, `OpenCV`, `Scikit-learn`, `Git`, `Figma` (UI/UX)
   - Semua dapat ditambah/ubah/hapus (1–96 tombol) langsung dari `/admin`.
3. **Experience & Achievements (`experiences`):**
   - Siswa SIJA — SMK Telkom Sidoarjo (Web Dev, AI, Basis Data, Jaringan Dasar)
   - COMPFEST UI — Data Science Academy
   - Pengurus OSIS & Koordinator Proyek Tim (HRIS, SIMORA, SahabatBuku)
   - Kompetitor Nasional (7 kompetisi AI, Karya Tulis, BMC, & Competitive Programming 2026)
4. **Projects (`projects` — 5 proyek dari `src/data/projects.js`):**
   - `DeployX — HRIS Sinergi Hotel & Villa` (live demo + GitHub + screenshot `/assets/HRIS_SINERGI.png`)
   - `BQIS — Biscuit Quality Intelligence System` (GitHub + `/assets/BQIS.png`)
   - `DTP AI Object Detector` (GitHub + `/assets/DTP_AI_OBJECTOR.png`)
   - `SIMORA` (GitHub + `/assets/SIMORA.png`)
   - `SahabatBuku` (GitHub + `/assets/SAHABATBUKU.png`)
5. **Semester 2 (`semester2_sections`):**
   - Seluruh isi dari `src/data/semester2Data.js` (cover, refleksi umum, 6 aspek perbandingan karakter + Lari Ritmik, 4 tantangan & solusi, 4 skill dipelajari, 7 lomba lengkap dengan gambar & link Google Docs/Canva, COMPFEST Academy, 11 item galeri DTP foto/video, dan pesan untuk Mama, Papa, & Bapak Galih).

---

## 8. Redesigned Semester 2 Visual System (`/semester-2`)

Agar tidak terpisahkan dari tema 3D portfolio:
- Menggunakan `SiteFrame` (Header & Footer yang sama), `Particles` background kosmik, dan token warna CSS Tailwind/Shadcn (`bg-background`, `text-foreground`, `border-border`, `bg-card/70 backdrop-blur-md`) sehingga mendukung **Dark & Light Mode** secara mulus.
- Heading memakai font `Unbounded` (`font-display`) dengan pola `SectionHeader` yang konsisten dengan homepage; body memakai `Space Grotesk` (`font-sans`).
- **7 Bagian terstruktur dengan sticky mini-nav / progress bar:**
  1. **Hero / Cover Semester 2:** Identitas siswa (Nama, NIS, Kelas XI SIJA 1), foto profil bergaya kartu kosmik, progress bar `SMT 1 → SMT 2` dengan animasi Motion, dan tombol cepat menuju **Refleksi Semester 1 ↗** (buka tab baru ke Gamma).
  2. **Refleksi Umum:** 4 kartu glassmorphic (Pemahaman Diri Sebelum SMK, Target Awal, Nilai Terbesar `Jaringan Dasar 92`, Fokus Perbaikan) + galeri foto dokumentasi (`about3.jpeg`, `about5.jpeg`).
  3. **Capaian Karakter:** Recharts `LineChart` responsif bertema dark/light (Semester 1 vs Semester 2) + grid 7 kartu skor (termasuk `Lari Ritmik: MAHIR`) + area catatan/foto Keagamaan, Kebugaran, Ketangguhan (tampil rapi jika diisi di `/admin`, tersembunyi elegan jika masih kosong).
  4. **Tantangan & Pembelajaran:** Banner ringkasan pembelajaran setahun, grid 4 kartu Tantangan & Solusi, serta 4 kartu Skill Dipelajari dengan progress bar animasi.
  5. **Kompetisi & Portofolio Lomba:** Filter kategori interaktif (`Semua`, `Karya Tulis`, `Kecerdasan Buatan`, `Bisnis & Inovasi`, `Competitive Programming`), grid kartu kompetisi dengan thumbnail & tautan karya, serta statistik ringkasan.
  6. **Partisipasi & Galeri DTP:** Kartu sorotan `COMPFEST Data Science Academy` (+ bagian Pra-PKL jika diisi) + masonry gallery responsif untuk 11 foto & video DTP dengan lightbox/preview.
  7. **Kesan & Pesan:** Komponen interaktif "Panggilan Masuk / Buka Pesan" bertema dark/light modern yang menampilkan ucapan untuk orang tua dan wali kelas (+ foto bersama bila diisi di `/admin`).

---

## 9. What's Left to the Builder

- Memilih/menyediakan ikon SVG lokal di `public/assets/keyboard/logos/` untuk skill baru yang belum ada di repo asli (`laravel`, `php`, `python`, `fastapi`, `flask`, `mysql`, `opencv`, `yolov8`, `sklearn`, `figma`, dll.) dengan fallback ke devicons CDN atau monogram SVG bersih.
- Mengatur detail layout responsif mobile/tablet untuk `/semester-2` dan `/admin`.
- Menentukan komponen UI form (Shadcn `Dialog`, `Tabs`, `Input`, `Textarea`, `Toast`) di `/admin` agar pengalaman CRUD cepat dan bebas bug.
- Membersihkan file warisan Vite (`vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, dll.) setelah migrasi Next.js 16 selesai dan terverifikasi.
- Menyediakan dokumen setup singkat (`README.md` / `.env.example`) berisi langkah 1-2-3 untuk menjalankan `supabase/schema.sql`, `supabase/seed.sql`, membuat user admin di Supabase Auth, dan menempel 4 env var di Vercel.

---

## 10. Verification Criteria

- `npm run typecheck` (`tsc --noEmit`) lulus tanpa error.
- `npm run lint` lulus tanpa error.
- `npm run build` (`next build`) lulus bersih dalam mode produksi tanpa env Supabase (verifikasi graceful fallback).
- Verifikasi visual & fungsional di browser lokal:
  - `/` memuat keyboard 3D interaktif dengan skill Nathaviela, section Skills, Experience, Projects (modal + slideshow), dan Contact — dan tombol switch `ID | EN` mengubah seluruh teks UI, konten proyek/pengalaman, dan deskripsi keyboard 3D.
  - Menu navigasi mengarah benar ke `/semester-2` (internal) dan Semester 1 (external link ke Gamma).
  - `/semester-2` menampilkan seluruh 7 bagian dalam dark & light mode serta kedua bahasa (`ID` & `EN`) tanpa overflow/broken assets.
  - `/admin` mengarahkan user yang belum login ke `/admin/login` dan menolak mutasi tak terotorisasi.
