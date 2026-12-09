-- =========================================================================
-- Seed Data: Nathaviela Thalita Kirana (Bilingual ID & EN)
-- Safe to re-run (idempotent upserts)
-- =========================================================================

-- 1. Site Config (id = 1)
insert into public.site_config (
  id, title, author, author_first_name, author_last_name,
  tagline, description_short, description_long,
  email, site_url, resume_url, semester1_url,
  github_username, github_repo, social, keywords
)
values (
  1,
  '{"id":"Nathaviela Thalita Kirana | AI Enthusiast & Web Developer","en":"Nathaviela Thalita Kirana | AI Enthusiast & Web Developer"}'::jsonb,
  'Nathaviela Thalita Kirana',
  'Nathaviela',
  'Thalita Kirana',
  '{"id":"AI Enthusiast & Web Developer","en":"AI Enthusiast & Web Developer"}'::jsonb,
  '{"id":"Siswa SIJA di SMK Telkom Sidoarjo yang berfokus pada Web Development, Computer Vision, dan Machine Learning.","en":"SIJA student at SMK Telkom Sidoarjo focused on Web Development, Computer Vision, and Machine Learning."}'::jsonb,
  '{"id":"Jelajahi portofolio Nathaviela Thalita Kirana — membangun sistem web modern dengan Laravel, React, Next.js, serta solusi AI berbasis YOLOv8, FastAPI, dan Machine Learning.","en":"Explore the portfolio of Nathaviela Thalita Kirana — building modern web systems with Laravel, React, Next.js, and AI solutions powered by YOLOv8, FastAPI, and Machine Learning."}'::jsonb,
  'heythismyword@gmail.com',
  'https://nathaviela.vercel.app',
  '',
  'https://refleksi-siswa-zc2zpz1.gamma.site/nathaviela',
  'nathavielathalitaaa',
  'portofolio',
  '{"github":"https://github.com/nathavielathalitaaa","linkedin":"https://www.linkedin.com/in/nathaviela/","instagram":"https://www.instagram.com/hey_nathaviela/","whatsapp":"https://wa.me/6289530025707"}'::jsonb,
  array['Nathaviela Thalita Kirana','Portfolio','AI Enthusiast','Web Developer','SMK Telkom Sidoarjo','SIJA','Laravel','React','Next.js','YOLOv8','FastAPI']
)
on conflict (id) do update set
  title = excluded.title,
  author = excluded.author,
  author_first_name = excluded.author_first_name,
  author_last_name = excluded.author_last_name,
  tagline = excluded.tagline,
  description_short = excluded.description_short,
  description_long = excluded.description_long,
  email = excluded.email,
  site_url = excluded.site_url,
  semester1_url = excluded.semester1_url,
  github_username = excluded.github_username,
  github_repo = excluded.github_repo,
  social = excluded.social,
  keywords = excluded.keywords,
  updated_at = now();

-- 2. Skills (18 3D Keyboard Keycaps)
insert into public.skills (slug, label, short_description, color, keyboard_color, icon, keyboard_icon, shortcut, sort_order)
values
  ('react', 'React', '{"id":"Membangun antarmuka web interaktif dengan arsitektur komponen modern dan hooks.","en":"Building interactive web interfaces with modern component architecture and hooks."}'::jsonb, '#61dafb', '#61dafb', '/assets/keyboard/logos/react.svg', '/assets/keyboard/logos/react.svg', 'KeyR', 1),
  ('nextjs', 'Next.js', '{"id":"Framework React full-stack untuk SSR, App Router, dan performa web optimal.","en":"Full-stack React framework for SSR, App Router, and optimal web performance."}'::jsonb, '#ffffff', '#18181b', '/assets/keyboard/logos/nextjs.svg', '/assets/keyboard/logos/nextjs.svg', 'KeyN', 2),
  ('js', 'JavaScript', '{"id":"Bahasa utama untuk logika interaktif browser, API, dan aplikasi web modern.","en":"Core language for interactive browser logic, APIs, and modern web applications."}'::jsonb, '#f0db4f', '#f0db4f', '/assets/keyboard/logos/js.svg', '/assets/keyboard/logos/js.svg', 'KeyJ', 3),
  ('ts', 'TypeScript', '{"id":"JavaScript dengan static typing untuk kode yang lebih aman dan mudah dirawat.","en":"Typed JavaScript for safer, more maintainable, and scalable applications."}'::jsonb, '#007acc', '#007acc', '/assets/keyboard/logos/ts.svg', '/assets/keyboard/logos/ts.svg', 'KeyT', 4),
  ('tailwind', 'Tailwind CSS', '{"id":"Styling utility-first yang cepat untuk desain responsif dan sistem tema konsisten.","en":"Utility-first CSS framework for rapid responsive design and consistent theming."}'::jsonb, '#38bdf8', '#38bdf8', '/assets/keyboard/logos/tailwind.svg', '/assets/keyboard/logos/tailwind.svg', 'KeyW', 5),
  ('vite', 'Vite', '{"id":"Build tool super cepat untuk pengembangan frontend modern berbasis ES modules.","en":"Lightning-fast frontend build tool powered by native ES modules."}'::jsonb, '#646cff', '#646cff', '/assets/keyboard/logos/vite.svg', '/assets/keyboard/logos/vite.svg', 'KeyV', 6),
  ('laravel', 'Laravel', '{"id":"Framework PHP elegan untuk membangun sistem HRIS, API, dan aplikasi enterprise.","en":"Elegant PHP framework for building HRIS platforms, APIs, and enterprise apps."}'::jsonb, '#ff2d20', '#ff2d20', '/assets/keyboard/logos/laravel.svg', '/assets/keyboard/logos/laravel.svg', 'KeyL', 7),
  ('php', 'PHP', '{"id":"Bahasa server-side andal untuk backend web, manajemen dokumen, dan sistem informasi.","en":"Reliable server-side language for web backends, document workflows, and info systems."}'::jsonb, '#777bb4', '#777bb4', '/assets/keyboard/logos/php.svg', '/assets/keyboard/logos/php.svg', 'KeyH', 8),
  ('fastapi', 'FastAPI', '{"id":"Framework Python berkecepatan tinggi untuk menyajikan model ML dan REST API.","en":"High-performance Python framework for serving ML models and REST APIs."}'::jsonb, '#009688', '#009688', '/assets/keyboard/logos/fastapi.svg', '/assets/keyboard/logos/fastapi.svg', 'KeyA', 9),
  ('flask', 'Flask', '{"id":"Micro-framework Python ringan untuk antarmuka web real-time computer vision.","en":"Lightweight Python micro-framework for real-time computer vision web interfaces."}'::jsonb, '#e2e8f0', '#334155', '/assets/keyboard/logos/flask.svg', '/assets/keyboard/logos/flask.svg', 'KeyK', 10),
  ('mysql', 'MySQL', '{"id":"Database relasional terstruktur untuk menyimpan data karyawan, absensi, dan audit.","en":"Structured relational database for employee records, attendance, and audit logs."}'::jsonb, '#4479a1', '#4479a1', '/assets/keyboard/logos/mysql.svg', '/assets/keyboard/logos/mysql.svg', 'KeyM', 11),
  ('postgres', 'PostgreSQL', '{"id":"Database relasional tingkat lanjut dengan dukungan JSONB dan RLS di Supabase.","en":"Advanced relational database powering JSONB storage and Row-Level Security on Supabase."}'::jsonb, '#336791', '#336791', '/assets/keyboard/logos/postgres.svg', '/assets/keyboard/logos/postgres.svg', 'KeyQ', 12),
  ('python', 'Python', '{"id":"Bahasa utama untuk eksplorasi data, machine learning, dan computer vision.","en":"Primary language for data science, machine learning, and computer vision pipelines."}'::jsonb, '#3776ab', '#3776ab', '/assets/keyboard/logos/python.svg', '/assets/keyboard/logos/python.svg', 'KeyP', 13),
  ('yolov8', 'YOLOv8', '{"id":"Model deteksi objek real-time berpresisi tinggi untuk pemrosesan webcam & video.","en":"High-precision real-time object detection model for webcam and video streams."}'::jsonb, '#10b981', '#10b981', '/assets/keyboard/logos/yolov8.svg', '/assets/keyboard/logos/yolov8.svg', 'KeyY', 14),
  ('opencv', 'OpenCV', '{"id":"Pustaka computer vision untuk ROI, deteksi wajah, dan pemrosesan frame video.","en":"Computer vision library for ROI selection, face detection, and frame processing."}'::jsonb, '#5c3ee8', '#5c3ee8', '/assets/keyboard/logos/opencv.svg', '/assets/keyboard/logos/opencv.svg', 'KeyO', 15),
  ('sklearn', 'Scikit-learn', '{"id":"Toolkit machine learning untuk PCA, clustering, dan evaluasi model prediktif.","en":"Machine learning toolkit for PCA, clustering, and predictive model evaluation."}'::jsonb, '#f7931e', '#f7931e', '/assets/keyboard/logos/sklearn.svg', '/assets/keyboard/logos/sklearn.svg', 'KeyS', 16),
  ('git', 'Git', '{"id":"Kontrol versi terdistribusi untuk kolaborasi tim, branching, dan rilis teratur.","en":"Distributed version control for team collaboration, branching, and clean releases."}'::jsonb, '#f1502f', '#f1502f', '/assets/keyboard/logos/git.svg', '/assets/keyboard/logos/git.svg', 'KeyG', 17),
  ('figma', 'Figma', '{"id":"Merancang wireframe, prototipe UI/UX, dan sistem desain sebelum implementasi kode.","en":"Designing wireframes, UI/UX prototypes, and design systems prior to coding."}'::jsonb, '#a259ff', '#a259ff', '/assets/keyboard/logos/figma.svg', '/assets/keyboard/logos/figma.svg', 'KeyF', 18)
on conflict (slug) do update set
  label = excluded.label,
  short_description = excluded.short_description,
  color = excluded.color,
  keyboard_color = excluded.keyboard_color,
  icon = excluded.icon,
  keyboard_icon = excluded.keyboard_icon,
  shortcut = excluded.shortcut,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 3. Experiences (replace seed entries if empty)
insert into public.experiences (title, company, periods, description, skill_slugs, credential_url, sort_order)
select * from (values
  (
    '{"id":"Siswa SIJA (Sistem Informasi, Jaringan & Aplikasi)","en":"SIJA Student (Information Systems, Networking & Applications)"}'::jsonb,
    '{"id":"SMK Telkom Sidoarjo","en":"SMK Telkom Sidoarjo"}'::jsonb,
    '[{"start":"2024","end":"Present"}]'::jsonb,
    '{"id":["Mendalami Web Development full-stack, kecerdasan buatan (AI), basis data relasional, serta Jaringan Dasar (nilai tertinggi 92).","Mengembangkan berbagai proyek nyata mulai dari sistem HRIS berbasis Laravel hingga aplikasi Computer Vision berbasis Python.","Aktif sebagai pengurus OSIS dan koordinator proyek tim lintas peran (PM, Developer, UI/UX)."],"en":["Focused on full-stack Web Development, Artificial Intelligence, relational databases, and Basic Networking (top grade 92).","Built production-oriented projects ranging from Laravel HRIS systems to Python Computer Vision applications.","Active in Student Council (OSIS) and cross-functional team coordination across PM, Developer, and UI/UX roles."]}'::jsonb,
    array['laravel','react','python','mysql'],
    '',
    1
  ),
  (
    '{"id":"Samsung Innovation Campus Batch 8","en":"Samsung Innovation Campus Batch 8"}'::jsonb,
    '{"id":"PT Samsung Electronics Indonesia","en":"PT Samsung Electronics Indonesia"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Menyelesaikan pelatihan intensif pemrograman Python, dasar-dasar Artificial Intelligence, dan pengembangan solusi teknologi.","Membangun fondasi kuat dalam logika pemrograman, pengolahan data, dan penerapan AI terapan."],"en":["Completed intensive training in Python programming, Artificial Intelligence fundamentals, and technology solution design.","Built a strong foundation in algorithmic logic, data processing, and applied AI engineering."]}'::jsonb,
    array['python','sklearn','opencv'],
    '/assets/certificates/136_Nathaviela Thalita Kirana.pdf',
    2
  ),
  (
    '{"id":"Belajar Dasar AI","en":"AI Fundamentals (Belajar Dasar AI)"}'::jsonb,
    '{"id":"Dicoding Indonesia","en":"Dicoding Indonesia"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Mempelajari konsep fundamental Artificial Intelligence, Machine Learning, Deep Learning, dan etika penerapan AI.","Lulus evaluasi pemahaman arsitektur AI modern untuk implementasi solusi berbasis data."],"en":["Mastered core concepts of Artificial Intelligence, Machine Learning, Deep Learning, and responsible AI.","Passed evaluations on modern AI architectures for data-driven problem solving."]}'::jsonb,
    array['python','sklearn','yolov8'],
    '/assets/certificates/sertifikat_course_dicoding_Nathaviela Thalita Kirana.pdf',
    3
  ),
  (
    '{"id":"Bootcamp Advance: Schematics ITS","en":"Bootcamp Advance: Schematics ITS"}'::jsonb,
    '{"id":"Institut Teknologi Sepuluh Nopember (ITS)","en":"Institut Teknologi Sepuluh Nopember (ITS)"}'::jsonb,
    '[{"start":"2025","end":"2025"}]'::jsonb,
    '{"id":["Mengikuti bootcamp pemrograman intensif bahasa Go dan problem solving algoritmik tingkat lanjut.","Mengasah kemampuan berpikir komputasional, struktur data, dan efisiensi algoritma."],"en":["Completed intensive programming bootcamp covering Go language and advanced algorithmic problem solving.","Sharpened computational thinking, data structures, and algorithm optimization."]}'::jsonb,
    array['ts','python','git'],
    '/assets/certificates/Nathaviela Thalita Kirana.pdf',
    4
  ),
  (
    '{"id":"Peserta Data Science Academy","en":"Data Science Academy Participant"}'::jsonb,
    '{"id":"COMPFEST — Universitas Indonesia","en":"COMPFEST — Universitas Indonesia"}'::jsonb,
    '[{"start":"2025","end":"2025"}]'::jsonb,
    '{"id":["Mengikuti program Data Science Academy yang diselenggarakan oleh COMPFEST Fakultas Ilmu Komputer UI.","Mempelajari eksplorasi data, pemodelan prediktif, feature importance, serta penyusunan insight berbasis data."],"en":["Completed the Data Science Academy organized by COMPFEST, Faculty of Computer Science, Universitas Indonesia.","Practiced exploratory data analysis, predictive modeling, feature importance, and data-driven storytelling."]}'::jsonb,
    array['python','sklearn','fastapi'],
    '',
    5
  ),
  (
    '{"id":"Web In Action (MIA 2026)","en":"Web In Action (MIA 2026)"}'::jsonb,
    '{"id":"KSM Multimedia UPN \"Veteran\" Jakarta","en":"KSM Multimedia UPN \"Veteran\" Jakarta"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Berpartisipasi dalam kompetisi pengembangan web nasional Multimedia In Action (MIA) 2026.","Merancang dan mengimplementasikan solusi web interaktif yang responsif dengan pengalaman pengguna modern."],"en":["Competed in the Multimedia In Action (MIA) 2026 national web development competition.","Designed and built responsive, interactive web solutions with modern user experience."]}'::jsonb,
    array['react','nextjs','tailwind'],
    '/assets/certificates/Nathaviela Thalita Kirana_Certificate_Multimedia In Action (MIA) 2026 .pdf',
    6
  ),
  (
    '{"id":"BRAND UI 2026","en":"BRAND UI 2026"}'::jsonb,
    '{"id":"Universitas Indonesia","en":"Universitas Indonesia"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Berpartisipasi dalam kompetisi inovasi dan strategi merek tingkat nasional BRAND UI 2026.","Mengembangkan konsep nilai produk, riset audiens, dan presentasi solusi bisnis kreatif."],"en":["Competed in BRAND UI 2026, a national brand strategy and innovation competition.","Developed product value propositions, audience research, and creative business pitches."]}'::jsonb,
    array['figma','nextjs'],
    '/assets/certificates/Nathaviela Thalita Kirana_BRAND-UI.pdf',
    7
  ),
  (
    '{"id":"Samsung Solve for Tomorrow — Design Thinking Workshop","en":"Samsung Solve for Tomorrow — Design Thinking Workshop"}'::jsonb,
    '{"id":"PT Samsung Electronics Indonesia","en":"PT Samsung Electronics Indonesia"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Mengikuti workshop Design Thinking untuk merumuskan inovasi teknologi yang berpusat pada manusia.","Melatih empati pengguna, perumusan masalah, ideasi cepat, dan validasi prototipe solusi."],"en":["Completed the Design Thinking Workshop focused on human-centered technology innovation.","Practiced user empathy, problem framing, rapid ideation, and solution prototyping."]}'::jsonb,
    array['figma','python'],
    '/assets/certificates/Sertifikat SFT 2026 - NATHAVIELA THALITA KIRANA.pdf',
    8
  ),
  (
    '{"id":"Jagoan Hosting Innovation & National BMC Competition","en":"Jagoan Hosting Innovation & National BMC Competition"}'::jsonb,
    '{"id":"Jagoan Hosting & Halo Mentor Indonesia","en":"Jagoan Hosting & Halo Mentor Indonesia"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Berkompetisi dalam Jagoan Hosting Innovation Competition serta National Business Model Canvas (BMC) Competition 2026.","Menggabungkan kelayakan teknis produk digital dengan model bisnis yang berkelanjutan."],"en":["Competed in the Jagoan Hosting Innovation Competition and National Business Model Canvas (BMC) Competition 2026.","Combined technical product feasibility with sustainable business model design."]}'::jsonb,
    array['laravel','react','figma'],
    '/assets/certificates/Nathaviela Thalita Kirana-Jagoan Hosting.pdf',
    9
  ),
  (
    '{"id":"Karya Tulis Pilihan & Kepemimpinan Pelajar","en":"Selected Writing & Student Leadership"}'::jsonb,
    '{"id":"NEXUS IMPACT · READERZEN · Telkom University Surabaya","en":"NEXUS IMPACT · READERZEN · Telkom University Surabaya"}'::jsonb,
    '[{"start":"2026","end":"2026"}]'::jsonb,
    '{"id":["Meraih penghargaan Best Idea pada NEXUS IMPACT: National Youth Essay Competition 2026.","Berkontribusi sebagai Penulis Buku Antologi \"Temaram\" (READERZEN 2026).","Berpartisipasi dalam East Java Student Leader Summit 2026 di Telkom University Surabaya."],"en":["Awarded Best Idea at NEXUS IMPACT: National Youth Essay Competition 2026.","Published contributor to the anthology book \"Temaram\" (READERZEN 2026).","Selected participant at the East Java Student Leader Summit 2026 hosted by Telkom University Surabaya."]}'::jsonb,
    array['git','figma'],
    '',
    10
  )
) as v(title, company, periods, description, skill_slugs, credential_url, sort_order)
where not exists (select 1 from public.experiences);

-- 4. Projects (5 projects)
insert into public.projects (
  slug, title, subtitle, category, year, role, summary, details,
  cover_image, gallery_images, live_url, github_url, frontend_skills, backend_skills, sort_order
)
values
  (
    'deployx-hris',
    'DeployX — HRIS Sinergi Hotel & Villa',
    '{"id":"Human Resource Information System untuk Digitalisasi Manajemen SDM","en":"Human Resource Information System for Digital HR Operations"}'::jsonb,
    '{"id":"Web Development / Sistem Informasi","en":"Web Development / Information System"}'::jsonb,
    '2026',
    '{"id":"AI Specialist / Developer","en":"AI Specialist / Developer"}'::jsonb,
    '{"id":"Sistem informasi manajemen SDM berbasis web untuk membantu Sinergi Hotel & Villa mengelola data karyawan, absensi AI-based name matching, pengajuan dokumen, multi-level approval, tanda tangan digital, serta audit trail terpusat.","en":"Web-based HRIS platform built for Sinergi Hotel & Villa to centralize employee records, AI-based name-matching attendance, digital document approvals, e-signatures, and role-based analytics."}'::jsonb,
    '{"id":["Mengelola data dan profil karyawan secara terpusat.","Menyediakan sistem pengajuan dan multi-level approval dokumen secara digital.","Menyediakan fitur tanda tangan digital serta import data karyawan dari Excel.","Menyediakan sistem absensi dengan AI-based name matching.","Menampilkan dashboard analytics, document archive, dan audit trail berdasarkan role pengguna.","Dibangun menggunakan arsitektur Laravel, PHP, MySQL, Tailwind CSS, dan Vite."],"en":["Centralized employee profiles and HR administration.","Digital document submission with role-based multi-level approval workflows.","Built-in digital signature support and Excel employee data import.","AI-based name matching for attendance verification.","Role-specific analytics dashboard, document archive, and activity audit trail.","Built on Laravel, PHP, MySQL, Tailwind CSS, and Vite."]}'::jsonb,
    '/assets/HRIS_SINERGI.png',
    array['/assets/HRIS_SINERGI.png'],
    'https://hrissinergi.remahbiskuit.my.id/login',
    'https://github.com/nathavielathalitaaa/HR-DTP-Project-Final',
    array['tailwind','vite','js'],
    array['laravel','php','mysql','python'],
    1
  ),
  (
    'bqis',
    'BQIS — Biscuit Quality Intelligence System',
    '{"id":"Intelligent Decision Support System untuk Analisis Kualitas Biskuit","en":"Intelligent Decision Support System for Biscuit Quality Analysis"}'::jsonb,
    '{"id":"Artificial Intelligence / Machine Learning","en":"Artificial Intelligence / Machine Learning"}'::jsonb,
    '2026',
    '{"id":"AI / Machine Learning Developer","en":"AI / Machine Learning Developer"}'::jsonb,
    '{"id":"Platform decision-support yang menggabungkan XGBoost, explainable AI, PCA & clustering, serta automated PDF reporting dengan backend FastAPI dan frontend React + Vite.","en":"Intelligent decision-support platform combining XGBoost predictive modeling, explainable AI, PCA & clustering, and automated PDF reporting with a FastAPI backend and React + Vite frontend."}'::jsonb,
    '{"id":["Mengimplementasikan XGBoost untuk prediksi dan analisis kualitas produk biskuit.","Menyediakan analisis feature importance dan pendekatan explainable AI.","Menerapkan PCA dan clustering untuk eksplorasi pola data produksi.","Menghasilkan automated reporting dalam format PDF serta dashboard visualisasi interaktif.","Menggunakan FastAPI sebagai backend service dan React + Vite sebagai frontend."],"en":["Implemented XGBoost predictive modeling for biscuit quality classification.","Provided feature importance and explainable AI insights for model transparency.","Applied PCA and clustering to uncover hidden production data patterns.","Generated automated PDF reports alongside an interactive analytics dashboard.","Powered by a FastAPI backend and React + Vite frontend."]}'::jsonb,
    '/assets/BQIS.png',
    array['/assets/BQIS.png'],
    '',
    'https://github.com/nathavielathalitaaa/BQIS',
    array['react','vite','tailwind'],
    array['python','fastapi','sklearn'],
    2
  ),
  (
    'dtp-object-detector',
    'DTP AI Object Detector',
    '{"id":"Real-Time Computer Vision untuk Object Detection dan Face Emotion Recognition","en":"Real-Time Computer Vision for Object Detection & Face Emotion Recognition"}'::jsonb,
    '{"id":"Artificial Intelligence / Computer Vision","en":"Artificial Intelligence / Computer Vision"}'::jsonb,
    '2026',
    '{"id":"AI Specialist / Computer Vision Developer","en":"AI Specialist / Computer Vision Developer"}'::jsonb,
    '{"id":"Aplikasi computer vision berbasis Python yang melakukan deteksi objek real-time via webcam maupun video menggunakan YOLOv8, Region of Interest (ROI), face detection, emotion recognition, dan monitoring FPS.","en":"Python-based computer vision app performing real-time object detection on webcam and video streams with YOLOv8, Region of Interest (ROI), face detection, emotion recognition, and live FPS monitoring."}'::jsonb,
    '{"id":["Deteksi objek real-time menggunakan webcam maupun file video dengan YOLOv8.","Fitur Region of Interest (ROI) dan pengaturan confidence threshold dinamis.","Integrasi face detection dan face emotion recognition.","Pemantauan statistik deteksi dan performa FPS secara real-time melalui antarmuka web Flask."],"en":["Real-time object detection across webcam and video inputs using YOLOv8.","Configurable Region of Interest (ROI) and confidence threshold controls.","Integrated face detection and face emotion recognition.","Live detection statistics and FPS telemetry served through a Flask web interface."]}'::jsonb,
    '/assets/DTP_AI_OBJECTOR.png',
    array['/assets/DTP_AI_OBJECTOR.png'],
    '',
    'https://github.com/nathavielathalitaaa/skomda_objectetection',
    array['js','tailwind'],
    array['python','yolov8','opencv','flask'],
    3
  ),
  (
    'simora',
    'SIMORA',
    '{"id":"Sistem Informasi dan Monitoring Berbasis Web","en":"Web-Based Information and Monitoring System"}'::jsonb,
    '{"id":"Web Development / Sistem Informasi","en":"Web Development / Information System"}'::jsonb,
    '2026',
    '{"id":"Developer","en":"Developer"}'::jsonb,
    '{"id":"Aplikasi web modular berbasis Laravel untuk mengelola informasi dan proses monitoring secara terstruktur, lengkap dengan API, database relasional, integrasi layanan AI, dan dokumentasi handover.","en":"Modular Laravel web application built for structured information and monitoring workflows, featuring clean APIs, relational database design, AI service integration, and handover documentation."}'::jsonb,
    '{"id":["Arsitektur aplikasi modular menggunakan framework Laravel.","Menyediakan backend dan REST API untuk komunikasi data yang bersih.","Mengintegrasikan layanan AI pada bagian tertentu dari sistem monitoring.","Dilengkapi struktur pengujian dan dokumentasi desain untuk pengembangan lanjutan."],"en":["Modular application architecture built on Laravel.","Dedicated backend and REST APIs for clean data exchange.","Integrated AI services within core monitoring workflows.","Includes automated test structure and handover documentation."]}'::jsonb,
    '/assets/SIMORA.png',
    array['/assets/SIMORA.png'],
    '',
    'https://github.com/nathavielathalitaaa/SIMORA_sprint',
    array['js','tailwind'],
    array['laravel','php','mysql'],
    4
  ),
  (
    'sahabatbuku',
    'SahabatBuku',
    '{"id":"AI-Assisted Learning Platform","en":"AI-Assisted Learning Platform"}'::jsonb,
    '{"id":"Artificial Intelligence / EdTech","en":"Artificial Intelligence / EdTech"}'::jsonb,
    '2026',
    '{"id":"AI / Product Development","en":"AI / Product Development"}'::jsonb,
    '{"id":"Platform pembelajaran berbasis web yang menyediakan pendampingan belajar dan pembuatan latihan soal melalui integrasi Open API. Memanfaatkan sumber belajar Sistem Isyarat Bahasa Indonesia (SIBI) untuk mendukung akses materi pembelajaran yang lebih interaktif.","en":"Web-based learning platform providing study assistance and practice question generation via Open API integration. Utilizes Indonesian Sign Language (SIBI) learning resources to support more interactive access to study materials."}'::jsonb,
    '{"id":["Integrasi Open API untuk pembuatan latihan soal dan pendampingan belajar secara dinamis.","Memanfaatkan sumber belajar Sistem Isyarat Bahasa Indonesia (SIBI) untuk akses materi pembelajaran yang lebih interaktif.","Menyediakan alur pendampingan belajar berbasis web yang terstruktur.","Dibangun menggunakan Laravel, PHP, MySQL, dan Open API."],"en":["Open API integration for dynamic practice question generation and study assistance.","Utilizes Indonesian Sign Language (SIBI) learning resources for more interactive study access.","Provides a structured web-based learning workflow.","Built with Laravel, PHP, MySQL, and Open API."]}'::jsonb,
    '/assets/SAHABATBUKU.png',
    array['/assets/SAHABATBUKU.png'],
    '',
    'https://github.com/lhohelhe/MyProject',
    array['js','tailwind'],
    array['laravel','php','mysql'],
    5
  )
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  category = excluded.category,
  year = excluded.year,
  role = excluded.role,
  summary = excluded.summary,
  details = excluded.details,
  cover_image = excluded.cover_image,
  gallery_images = excluded.gallery_images,
  live_url = excluded.live_url,
  github_url = excluded.github_url,
  frontend_skills = excluded.frontend_skills,
  backend_skills = excluded.backend_skills,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 5. Semester 2 Sections (9 section keys)
insert into public.semester2_sections (section_key, data)
values
  (
    'cover',
    '{"judulKreatif":{"id":"REFLEKSI DIRI & TARGET PENGEMBANGAN SISWA SEMESTER 2","en":"STUDENT SELF-REFLECTION & GROWTH TARGETS — SEMESTER 2"},"namaSiswa":"NATHAVIELA THALITA KIRANA","nis":"1164/0182.065","kelas":"XI SIJA 1","fotoDiriPath":"/assets/IDENTITAS_SEMESTER2.png"}'::jsonb
  ),
  (
    'refleksi_umum',
    '{"pemahamanDiriSebelumSMK":{"id":"Berasal dari boarding school tanpa HP, jadi digitalisasiku minim. Melihat teknologi berkembang cepat, aku sempat ragu bisa mengejar dan mengembangkan skill di bidang ini.","en":"Coming from a boarding school without phones, my digital exposure was minimal. Seeing technology evolve rapidly, I initially doubted whether I could catch up and grow in this field."},"targetHarapanAwalKelasX":{"id":"Bisa menyamakan posisi dengan teman-teman yang sudah lebih familiar dengan dunia digital.","en":"To catch up and stand on equal footing with peers who were already familiar with the digital world."},"nilaiTerbesarSatuSemester":{"id":"Jaringan Dasar, dengan nilai 92.","en":"Basic Networking, with a top score of 92."},"fokusPerbaikanSemesterBerikutnya":{"id":"Menghasilkan prestasi nyata di bidang keahlian yang aku tekuni.","en":"Achieving tangible awards and accomplishments in my specialized technical fields."},"galleryImages":["/assets/about3.jpeg","/assets/about5.jpeg"]}'::jsonb
  ),
  (
    'capaian_karakter',
    '{"keagamaan":{"deskripsi":{"id":"","en":""},"fotoPath":""},"kebugaran":{"beepTest":"85","plank":"90","pushUp":"87","sitUp":"87","lariRitmik":"MAHIR","deskripsi":{"id":"","en":""},"fotoPath":""},"ketangguhan":{"deskripsi":{"id":"","en":""},"fotoPath":""}}'::jsonb
  ),
  (
    'perbandingan_karakter',
    '[{"aspek":{"id":"BTQ / Keagamaan","en":"Spiritual / BTQ"},"semester1":83,"semester2":92},{"aspek":{"id":"Beep Test","en":"Beep Test"},"semester1":80,"semester2":85},{"aspek":{"id":"Baris-Berbaris","en":"Marching / Discipline"},"semester1":86,"semester2":96},{"aspek":{"id":"Push Up","en":"Push Up"},"semester1":80,"semester2":87},{"aspek":{"id":"Sit Up","en":"Sit Up"},"semester1":80,"semester2":87},{"aspek":{"id":"Plank","en":"Plank"},"semester1":80,"semester2":90}]'::jsonb
  ),
  (
    'tantangan_pembelajaran',
    '{"ringkasanPembelajaranSetahun":{"id":"Satu tahun penuh diwarnai berbagai tantangan — mulai dari berakhirnya masa jabatan OSIS, menekuni beragam bidang untuk meraih prestasi, hingga menyelesaikan proyek-proyek sekolah. Perjalanan ini membentuk kemampuan multitalenta yang terus berkembang.","en":"A full year shaped by diverse challenges — from concluding my OSIS term, competing across multiple disciplines, to delivering school engineering projects. This journey forged a continuously growing multidisciplinary skill set."},"tantanganList":[{"tantangan":{"id":"Komunikasi Tim","en":"Team Communication"},"deskripsi":{"id":"Mengelola koordinasi antara project manager, developer, dan desainer UI/UX yang kerap tumpang tindih dalam pembagian kerja.","en":"Managing coordination among project managers, developers, and UI/UX designers when responsibilities overlapped."},"solusi":{"id":"Menerapkan pembagian tugas terstruktur dan mengadakan sesi penyelarasan berkala untuk menyamakan alur kerja.","en":"Implemented structured task ownership and regular alignment syncs to keep workflows unified."}},{"tantangan":{"id":"Skill Coding","en":"Coding Skills"},"deskripsi":{"id":"Mempelajari Laravel, API, React, dan JavaScript di tengah padatnya tenggat pengerjaan tugas sekolah.","en":"Mastering Laravel, REST APIs, React, and JavaScript amid tight school project deadlines."},"solusi":{"id":"Menyusun jadwal belajar pemrograman secara rutin di malam hari serta menerapkan langsung ke proyek praktis.","en":"Built a consistent evening coding routine and applied every concept directly to real projects."}},{"tantangan":{"id":"AI Enthusiast","en":"AI Exploration"},"deskripsi":{"id":"Mengeksplorasi deteksi objek, korelasi fitur, scraping data, dan sistem rekap karyawan berbasis AI dengan waktu belajar yang terbatas.","en":"Exploring object detection, feature correlation, data scraping, and AI-powered HR recap systems under limited study time."},"solusi":{"id":"Menggunakan model prapelatihan (pre-trained) yang disesuaikan secara efisien guna meminimalkan durasi riset.","en":"Leveraged fine-tuned pre-trained models efficiently to accelerate research and prototyping."}},{"tantangan":{"id":"Karya Tulis","en":"Creative & Essay Writing"},"deskripsi":{"id":"Mengikuti beberapa lomba cerpen yang kerap berbenturan dengan tenggat sekolah.","en":"Competing in multiple short-story and essay contests while balancing academic deadlines."},"solusi":{"id":"Menyelesaikan prioritas tugas akademik terlebih dahulu sebelum mengalokasikan waktu menulis fiksi secara konsisten.","en":"Completed core academic priorities first before dedicating focused blocks for writing."}}],"skillsDipelajari":[{"namaSkill":{"id":"Komunikasi & Kolaborasi Tim","en":"Team Communication & Collaboration"},"deskripsi":{"id":"Koordinasi lintas peran: PM, Developer, UI/UX Designer","en":"Cross-role coordination: PM, Developer, UI/UX Designer"},"project":{"id":"Proyek Kelompok & OSIS","en":"Team Projects & OSIS"},"persentase":85,"alasan":{"id":"Telah sukses memimpin penyelarasan peran dan komunikasi di dua proyek tim serta kepengurusan organisasi OSIS.","en":"Successfully led role alignment and communication across two major team projects and OSIS leadership."}},{"namaSkill":{"id":"Web Development","en":"Web Development"},"deskripsi":{"id":"Laravel · REST API · React · JavaScript","en":"Laravel · REST API · React · JavaScript"},"project":{"id":"Proyek SahabatBuku & Portofolio","en":"SahabatBuku & Portfolio"},"persentase":90,"alasan":{"id":"Berhasil mengintegrasikan fullstack Laravel dan React secara mandiri untuk platform SahabatBuku dan halaman portofolio.","en":"Independently integrated full-stack Laravel and React architectures for SahabatBuku and this portfolio."}},{"namaSkill":{"id":"Kecerdasan Buatan (AI)","en":"Artificial Intelligence (AI)"},"deskripsi":{"id":"Deteksi objek · Scraping data · Rekap cerdas berbasis AI","en":"Object detection · Data scraping · AI-powered analytics"},"project":{"id":"Rekap Karyawan AI & Object Detector","en":"AI HR Recap & Object Detector"},"persentase":80,"alasan":{"id":"Telah sukses mengimplementasikan deteksi objek YOLOv8 dan pemrosesan data karyawan cerdas berbasis kecerdasan buatan.","en":"Implemented YOLOv8 real-time object detection and AI-driven employee data processing."}},{"namaSkill":{"id":"Karya Tulis","en":"Creative & Essay Writing"},"deskripsi":{"id":"Penulisan cerpen kompetitif di tengah jadwal akademik","en":"Competitive short-story and essay writing alongside academics"},"project":{"id":"Lomba Cerpen & Karya Sastra","en":"Short-Story & Literature Contests"},"persentase":75,"alasan":{"id":"Telah menghasilkan beberapa karya sastra orisinal dan aktif berpartisipasi dalam ajang kepenulisan nasional.","en":"Authored original literary works and actively competed in national writing competitions."}}]}'::jsonb
  ),
  (
    'portofolio_lomba',
    '{"lombaList":[{"namaLomba":"NEXUS IMPACT: National Youth Essay Competition 2026","kategori":{"id":"Karya Tulis","en":"Writing & Essay"},"icon":"pen-nib","warna":"#e5345a","gambarPath":"/assets/NEXUS2.jpeg","link":"https://docs.google.com/document/d/1F8Ma_SAzFUNPXmsZgJP3pLq72VImCtYo/edit?usp=sharing&ouid=116011274067610750634&rtpof=true&sd=true"},{"namaLomba":"AI Open Innovation Challenge 2026","kategori":{"id":"Kecerdasan Buatan","en":"Artificial Intelligence"},"icon":"robot","warna":"#6366f1","gambarPath":"/assets/AI Open Innovation Challenge 2026.png","link":"https://docs.google.com/document/d/1H_FnQGi0qmPrteWljBIqsBZEdZKhJOoaCid4XBuBEDg/edit?usp=sharing"},{"namaLomba":"Universitas Pakuan Lomba Cerpen 2026","kategori":{"id":"Karya Tulis","en":"Writing & Essay"},"icon":"pen-nib","warna":"#e5345a","gambarPath":"/assets/Universitas Pakuan Lomba Cerpen 2026 .png","link":"https://docs.google.com/document/d/1z_o71NnnazekT05yJcdUFjRnvFSBbxX3icewCAI7-Ck/edit?usp=sharing"},{"namaLomba":"Halo Mentor NATIONAL BMC COMPETITION 2026","kategori":{"id":"Bisnis & Inovasi","en":"Business & Innovation"},"icon":"lightbulb","warna":"#f59e0b","gambarPath":"/assets/Halo Mentor NATIONAL BMC COMPETITION 2026.png","link":"https://canva.link/1yry4epyr27n0s1"},{"namaLomba":"Coding & Algorithms Tournament (CAT) 2026","kategori":{"id":"Competitive Programming","en":"Competitive Programming"},"icon":"code","warna":"#10b981","gambarPath":"/assets/Coding & Algorithms Tournament (CAT) 2026.png"},{"namaLomba":"Algoquest: Math, Logic, and Coding Competition","kategori":{"id":"Competitive Programming","en":"Competitive Programming"},"icon":"code","warna":"#10b981","gambarPath":"/assets/Algoquest math, logic, and coding competition.png"},{"namaLomba":"Universitas Pertamina Competitive Programming","kategori":{"id":"Competitive Programming","en":"Competitive Programming"},"icon":"code","warna":"#10b981","gambarPath":"/assets/Universitas Pertamina Competitive Programming.png"}]}'::jsonb
  ),
  (
    'partisipasi',
    '{"kegiatanAkademikList":[{"namaKegiatan":"COMPFEST Academy: Data Science Academy","status":{"id":"Selesai","en":"Completed"},"deskripsi":{"id":"Mengikuti program akademi data science yang diselenggarakan oleh COMPFEST UI.","en":"Completed the Data Science Academy program hosted by COMPFEST Universitas Indonesia."},"gambarPath":"/assets/Compfest.png"}],"praPkl":{"deskripsi":{"id":"","en":""},"fotoPath":""}}'::jsonb
  ),
  (
    'dtp_gallery',
    '[{"src":"/assets/DTP1.jpeg","label":"DTP 1","ratio":1.3333,"type":"image"},{"src":"/assets/DTP2.jpeg","label":"DTP 2","ratio":0.75,"type":"image"},{"src":"/assets/DTP3.jpeg","label":"DTP 3","ratio":1.7778,"type":"image"},{"src":"/assets/DTP4.jpeg","label":"DTP 4","ratio":1,"type":"image"},{"src":"/assets/dtp5.jpeg","label":"DTP 5","ratio":0.75,"type":"image"},{"src":"/assets/DTP6.mp4","label":"DTP 6","ratio":0.5625,"type":"video"},{"src":"/assets/DTP7.mp4","label":"DTP 7","ratio":1.7778,"type":"video"},{"src":"/assets/DTP8.mp4","label":"DTP 8","ratio":0.5625,"type":"video"},{"src":"/assets/DTP9.mp4","label":"DTP 9","ratio":1.7778,"type":"video"},{"src":"/assets/DTP10.jpeg","label":"DTP 10","ratio":1.3333,"type":"image"},{"src":"/assets/DTP11.jpeg","label":"DTP 11","ratio":0.75,"type":"image"}]'::jsonb
  ),
  (
    'kesan_pesan',
    '{"pesanUntukOrangTua":{"id":"Terima kasih yang tulus untuk Mama dan Papa atas doa dan dukungan yang tak pernah putus. Juga untuk Bapak Galih, wali kelas saya, atas perhatian dan bimbingan yang tak pernah luntur sepanjang semester ini.","en":"Heartfelt gratitude to Mom and Dad for your endless prayers and unwavering support. And to Mr. Galih, my homeroom teacher, for your continuous care and guidance throughout this semester."},"fotoBersamaOrangTuaPath":""}'::jsonb
  )
on conflict (section_key) do update set
  data = excluded.data,
  updated_at = now();
