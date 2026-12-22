import type { Localized } from "@/types/portfolio";

export interface XiiCoverData {
  name: string;
  className: string;
  semester: string;
  academicYear: string;
  title: Localized<string>;
  photoUrl: string;
}

export interface GeneralReflectionEntry {
  key: string;
  label: Localized<string>;
  content: Localized<string>;
}

export interface CharacterAchievementData {
  title: Localized<string>;
  plants: Array<Localized<string>>;
  summary: Localized<string>;
  reflection: Localized<string>;
  mainMediaUrl: string;
  finalMediaUrl: string;
}

export interface ChallengeEntry {
  id: string;
  title: Localized<string>;
  description: Localized<string>;
  solution: Localized<string>;
  evidenceUrl?: string;
}

export interface SkillEntry {
  id: string;
  name: Localized<string>;
  competencies: Localized<string>;
  description: Localized<string>;
  percentage?: number;
  levelTag?: string;
  proofs?: {
    id: string;
    label: string;
    note: Localized<string>;
    href?: string;
  }[];
}

export interface PortfolioCategory {
  id: string;
  label: Localized<string>;
}

export interface VerifiedCertificateItem {
  id: string;
  portfolioGroup: "competition" | "training";
  subCategoryId: string;
  title: Localized<string>;
  organizer: Localized<string>;
  date: Localized<string>;
  achievement: Localized<string>;
  description: Localized<string>;
  thumbPath: string;
  previewPath: string;
  originalPath: string;
  externalReference?: string;
}

export interface VisualDocumentationVideo {
  id: string;
  src: string;
  poster: string;
  durationSeconds: number;
  aspectRatio: "9/16" | "16/9";
  featured: boolean;
  label: Localized<string>;
}

export interface ClosingMessagesData {
  personalMessage: Localized<string>;
  parentMessage: Localized<string>;
  teacherMessage: Localized<string>;
  closingStatement: Localized<string>;
}

export interface XiiSemester1Data {
  cover: XiiCoverData;
  generalReflection: GeneralReflectionEntry[];
  characterAchievement: CharacterAchievementData;
  challengesLearning: {
    challenges: ChallengeEntry[];
    skills: SkillEntry[];
  };
  competitions: {
    categories: PortfolioCategory[];
    items: VerifiedCertificateItem[];
  };
  trainingPrograms: {
    categories: PortfolioCategory[];
    items: VerifiedCertificateItem[];
  };
  visualDocumentation: {
    videos: VisualDocumentationVideo[];
  };
  closingMessages: ClosingMessagesData;
}

export const XII_SEMESTER_1_DATA: XiiSemester1Data = {
  cover: {
    name: "NATHAVIELA THALITA KIRANA",
    className: "XII SIJA 1",
    semester: "Semester 1",
    academicYear: "2026/2027",
    title: {
      id: "REFLEKSI DIRI & TARGET PENGEMBANGAN SISWA",
      en: "STUDENT SELF-REFLECTION & GROWTH TARGETS",
    },
    photoUrl: "/assets/semester-xii-1/identity/portrait.webp",
  },
  generalReflection: [
    {
      key: "initial-target-xii",
      label: {
        id: "Target & Harapan Awal Kelas XII",
        en: "Initial Grade XII Goals & Expectations",
      },
      content: {
        id: "Konsisten mempertahankan gelar Juara UKL kelas dan menaklukkan berbagai kompetisi tingkat nasional sebagai pijakan awal di kelas XII",
        en: "Consistently maintaining the title of class UKL Champion and conquering various national-level competitions as an initial foothold in Grade XII",
      },
    },
    {
      key: "biggest-achievement",
      label: {
        id: "Pencapaian Terbesar Satu Semester",
        en: "Greatest Achievement This Semester",
      },
      content: {
        id: "Menembus **babak final kompetisi besar tingkat nasional** (terkendala faktor eksternal pada tahap akhir)",
        en: "Reached the **final round of a major national-level competition** (constrained by external factors in the final stage)",
      },
    },
    {
      key: "next-focus",
      label: {
        id: "Fokus Perbaikan Berikutnya",
        en: "Next Focus for Improvement",
      },
      content: {
        id: "Sinergi partner tim yang lebih solid serta ketangkasan bangkit dan bergerak cepat setelah evaluasi",
        en: "Stronger team partner synergy along with the agility to bounce back and move quickly after evaluation",
      },
    },
  ],
  characterAchievement: {
    title: {
      id: "Penanaman Hidroponik Tanaman Dapur Menggunakan Galon Bekas",
      en: "Hydroponic Kitchen-Plant Cultivation Using Repurposed Gallons",
    },
    plants: [
      { id: "Tomat", en: "Tomato" },
      { id: "Cabai", en: "Chili Pepper" },
    ],
    summary: { id: "", en: "" },
    reflection: { id: "", en: "" },
    mainMediaUrl: "",
    finalMediaUrl: "",
  },
  challengesLearning: {
    challenges: [
      {
        id: "team-communication",
        title: {
          id: "Komunikasi Tim",
          en: "Team Communication",
        },
        description: {
          id: "Mengelola koordinasi antara project manager, developer, dan desainer UI/UX yang kerap tumpang tindih dalam pembagian kerja.",
          en: "Managing coordination across project managers, developers, and UI/UX designers where task division often overlapped.",
        },
        solution: {
          id: "Menerapkan pembagian tugas terstruktur dan mengadakan sesi penyelarasan berkala untuk menyamakan alur kerja.",
          en: "Applied structured task delegation and held regular alignment sessions to synchronize workflows.",
        },
      },
      {
        id: "coding-skill",
        title: {
          id: "Skill Coding",
          en: "Coding Skills",
        },
        description: {
          id: "Mempelajari Laravel, API, React, dan JavaScript di tengah padatnya tenggat pengerjaan tugas sekolah.",
          en: "Learning Laravel, APIs, React, and JavaScript amid tight school assignment deadlines.",
        },
        solution: {
          id: "Menyusun jadwal belajar pemrograman secara rutin di malam hari serta menerapkan langsung ke proyek praktis.",
          en: "Scheduled consistent evening coding study sessions and applied concepts directly to practical projects.",
        },
      },
      {
        id: "ai-enthusiast",
        title: {
          id: "AI Enthusiast",
          en: "AI Enthusiast",
        },
        description: {
          id: "Mengeksplorasi deteksi objek, korelasi fitur, scraping data, dan sistem rekap karyawan berbasis AI dengan waktu belajar yang terbatas.",
          en: "Exploring object detection, feature correlation, data scraping, and AI-based employee recap systems with limited study time.",
        },
        solution: {
          id: "Menggunakan model prapelatihan (pre-trained) yang disesuaikan secara efisien guna meminimalkan durasi riset.",
          en: "Leveraged pre-trained models adapted efficiently to minimize research time.",
        },
      },
      {
        id: "creative-writing",
        title: {
          id: "Karya Tulis",
          en: "Creative Writing",
        },
        description: {
          id: "Mengikuti beberapa lomba cerpen yang kerap berbenturan dengan tenggat sekolah.",
          en: "Participating in multiple short story competitions that frequently overlapped with school deadlines.",
        },
        solution: {
          id: "Menyelesaikan prioritas tugas akademik terlebih dahulu sebelum mengalokasikan waktu menulis fiksi secara konsisten.",
          en: "Prioritized completing academic assignments first before dedicating consistent time to fiction writing.",
        },
      },
    ],
    skills: [
      {
        id: "team-collaboration",
        name: {
          id: "Komunikasi & Kolaborasi Tim",
          en: "Team Communication & Collaboration",
        },
        competencies: {
          id: "Koordinasi lintas peran: PM, Developer, UI/UX Designer",
          en: "Cross-role coordination: PM, Developer, UI/UX Designer",
        },
        description: {
          id: "Proyek Kelompok & Kompetisi Tim — Memimpin penyelarasan peran dan komunikasi di proyek pengembangan produk serta kompetisi tim lintas peran.",
          en: "Group & Competition Team Projects — Led role alignment and communication across product development and cross-functional competition teams.",
        },
        percentage: 85,
        levelTag: "APPLIED",
        proofs: [
          {
            id: "proof-deployx-team",
            label: "DeployX — HRIS Sinergi",
            note: {
              id: "Koordinasi tim lintas peran dalam pengembangan sistem HRIS operasional hotel & villa.",
              en: "Cross-role team coordination for the hotel & villa HRIS operations platform.",
            },
            href: "/#projects",
          },
          {
            id: "proof-simora-team",
            label: "SIMORA",
            note: {
              id: "Penyelarasan alur kerja antara kebutuhan pengguna, desain antarmuka, dan implementasi web.",
              en: "Workflow alignment between user requirements, UI design, and web implementation.",
            },
            href: "/#projects",
          },
          {
            id: "proof-sft-team",
            label: "Samsung SFT 2026",
            note: {
              id: "Kolaborasi tim Realita Kehidupan pada Design Thinking Workshop Samsung Solve for Tomorrow.",
              en: "Team Realita Kehidupan collaboration in the Samsung Solve for Tomorrow Design Thinking Workshop.",
            },
            href: "#lomba",
          },
        ],
      },
      {
        id: "web-development",
        name: {
          id: "Web Development",
          en: "Web Development",
        },
        competencies: {
          id: "Laravel · REST API · React · JavaScript",
          en: "Laravel · REST API · React · JavaScript",
        },
        description: {
          id: "Proyek SahabatBuku, SIMORA & Portofolio — Mengintegrasikan fullstack Laravel, REST API, dan React secara mandiri.",
          en: "SahabatBuku, SIMORA & Portfolio — Independently integrated fullstack Laravel, REST APIs, and React.",
        },
        percentage: 90,
        levelTag: "CORE",
        proofs: [
          {
            id: "proof-sahabatbuku",
            label: "SahabatBuku",
            note: {
              id: "Platform pembelajaran Laravel + Open API dengan integrasi sumber belajar SIBI interaktif.",
              en: "Laravel + Open API learning platform integrating interactive SIBI sign-language resources.",
            },
            href: "/#projects",
          },
          {
            id: "proof-simora-web",
            label: "SIMORA",
            note: {
              id: "Sistem informasi dan monitoring berbasis web untuk pengelolaan data terstruktur.",
              en: "Web-based information and monitoring system for structured data management.",
            },
            href: "/#projects",
          },
          {
            id: "proof-deployx-web",
            label: "DeployX — HRIS Sinergi",
            note: {
              id: "Digitalisasi manajemen SDM melalui antarmuka web dan alur data terintegrasi.",
              en: "HR management digitalization through web interfaces and integrated data flows.",
            },
            href: "/#projects",
          },
        ],
      },
      {
        id: "artificial-intelligence",
        name: {
          id: "Kecerdasan Buatan (AI)",
          en: "Artificial Intelligence (AI)",
        },
        competencies: {
          id: "Deteksi objek · Scraping data · Rekap cerdas berbasis AI",
          en: "Object detection · Data scraping · AI-powered smart recap",
        },
        description: {
          id: "DTP AI Object Detector, BQIS & Rekap Karyawan AI — Mengimplementasikan YOLOv8 dan analisis data cerdas.",
          en: "DTP AI Object Detector, BQIS & AI Employee Recap — Implemented YOLOv8 and intelligent data analysis.",
        },
        percentage: 80,
        levelTag: "ACTIVE",
        proofs: [
          {
            id: "proof-dtp-yolo",
            label: "DTP AI Object Detector",
            note: {
              id: "Deteksi objek real-time YOLOv8, ROI, deteksi wajah, pengenalan emosi, dan monitoring FPS.",
              en: "Real-time YOLOv8 object detection, ROI, face detection, emotion recognition, and live FPS monitoring.",
            },
            href: "/#projects",
          },
          {
            id: "proof-bqis",
            label: "BQIS",
            note: {
              id: "Intelligent Decision Support System untuk analisis kualitas biskuit berbasis data.",
              en: "Intelligent Decision Support System for data-driven biscuit quality analysis.",
            },
            href: "/#projects",
          },
          {
            id: "proof-hris-ai",
            label: "Rekap Karyawan AI",
            note: {
              id: "Pemrosesan dan rekap data karyawan cerdas untuk mendukung evaluasi operasional.",
              en: "Smart employee data processing and recap supporting operational evaluation.",
            },
            href: "/#projects",
          },
        ],
      },
      {
        id: "writing-literature",
        name: {
          id: "Karya Tulis",
          en: "Creative Writing",
        },
        competencies: {
          id: "Penulisan cerpen kompetitif di tengah jadwal akademik",
          en: "Competitive short story writing alongside academic schedules",
        },
        description: {
          id: "Lomba Cerpen & Karya Sastra — Menghasilkan karya sastra orisinal dan aktif di ajang kepenulisan nasional.",
          en: "Short Story Competitions & Literary Works — Produced original literary works and participated in national writing competitions.",
        },
        percentage: 75,
        levelTag: "LITERARY",
        proofs: [
          {
            id: "proof-temaram",
            label: 'Antologi "Temaram"',
            note: {
              id: "Pemenang Lomba Menulis Cerpen READERZEN Juni 2026 & penulis resmi buku antologi.",
              en: "Winner of READERZEN June 2026 Short Story Competition & published anthology author.",
            },
            href: "#lomba",
          },
          {
            id: "proof-nexus",
            label: "NEXUS IMPACT 2026",
            note: {
              id: "Penghargaan Best Idea pada Kompetisi Esai Nasional PT Vetrion Amartya Indonesia.",
              en: "Best Idea award at the NEXUS IMPACT 2026 National Essay Competition.",
            },
          },
        ],
      },
    ],
  },
  competitions: {
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      {
        id: "business",
        label: { id: "Bisnis & Inovasi", en: "Business & Innovation" },
      },
      {
        id: "web",
        label: { id: "Pengembangan Web", en: "Web Development" },
      },
      {
        id: "writing",
        label: { id: "Karya Tulis", en: "Writing & Literature" },
      },
    ],
    items: [
      {
        id: "emic-2026",
        portfolioGroup: "competition",
        subCategoryId: "business",
        title: {
          id: "Engineering Management Innovation Competition (EMIC) 2026",
          en: "Engineering Management Innovation Competition (EMIC) 2026",
        },
        organizer: {
          id: "FTI ITB & MTI ITB (MR Days 2026)",
          en: "FTI ITB & MTI ITB (MR Days 2026)",
        },
        date: { id: "18 Oktober 2026", en: "October 18, 2026" },
        achievement: {
          id: "Peserta Babak Penyisihan",
          en: "Preliminary Round Participant",
        },
        description: {
          id: 'Berpartisipasi pada babak penyisihan Engineering Management Innovation Competition (EMIC) 2026 bertema "Redefining Value Through Sustainable Innovation".',
          en: 'Participated in the preliminary round of the Engineering Management Innovation Competition (EMIC) 2026 themed "Redefining Value Through Sustainable Innovation".',
        },
        thumbPath: "/assets/semester-xii-1/certificates/thumbs/emic-2026.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/emic-2026.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/competitions/emic-2026.jpg",
      },
      {
        id: "brand-ui-2026",
        portfolioGroup: "competition",
        subCategoryId: "business",
        title: { id: "BRAND UI 2026", en: "BRAND UI 2026" },
        organizer: {
          id: "Universitas Indonesia",
          en: "Universitas Indonesia",
        },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Semifinalist", en: "Semifinalist" },
        description: {
          id: "Kompetisi inovasi dan strategi merek tingkat nasional yang diselenggarakan di Universitas Indonesia.",
          en: "National brand strategy and innovation competition hosted at Universitas Indonesia.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/brand-ui-2026.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/brand-ui-2026.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/competitions/brand-ui-2026.pdf",
      },
      {
        id: "jagoan-hosting-2026",
        portfolioGroup: "competition",
        subCategoryId: "business",
        title: {
          id: "Jagoan Hosting Innovation Competition 2026",
          en: "Jagoan Hosting Innovation Competition 2026",
        },
        organizer: {
          id: "Jagoan Hosting Indonesia",
          en: "Jagoan Hosting Indonesia",
        },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Peserta", en: "Participant" },
        description: {
          id: "Berpartisipasi dalam kompetisi inovasi teknologi dan produk digital tingkat nasional oleh Jagoan Hosting.",
          en: "Participated in the national digital product and technology innovation competition by Jagoan Hosting.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/jagoan-hosting-2026.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/jagoan-hosting-2026.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/competitions/jagoan-hosting-2026.pdf",
      },
      {
        id: "empower-esco-2026",
        portfolioGroup: "competition",
        subCategoryId: "business",
        title: {
          id: "Empower ESCO ITS 2026",
          en: "Empower ESCO ITS 2026",
        },
        organizer: {
          id: "Institut Teknologi Sepuluh Nopember (ITS)",
          en: "Institut Teknologi Sepuluh Nopember (ITS)",
        },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Peserta", en: "Participant" },
        description: {
          id: "Berpartisipasi dalam kompetisi inovasi dan ide solusi di ajang Empower ESCO ITS 2026.",
          en: "Participated in the solution and innovation competition at Empower ESCO ITS 2026.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/empower-esco-2026.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/empower-esco-2026.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/competitions/empower-esco-2026.png",
      },
      {
        id: "mia-wim-2026",
        portfolioGroup: "competition",
        subCategoryId: "web",
        title: {
          id: "Multimedia In Action (MIA) 2026 — Web In Action",
          en: "Multimedia In Action (MIA) 2026 — Web In Action",
        },
        organizer: {
          id: 'KSM Multimedia UPN "Veteran" Jakarta',
          en: 'KSM Multimedia UPN "Veteran" Jakarta',
        },
        date: { id: "2026", en: "2026" },
        achievement: {
          id: "Peserta Web In Action Track",
          en: "Web In Action Track Participant",
        },
        description: {
          id: 'Berpartisipasi dalam cabang Web In Action pada kompetisi nasional Multimedia In Action (MIA) 2026 di UPN "Veteran" Jakarta.',
          en: 'Competed in the Web In Action track at Multimedia In Action (MIA) 2026 hosted by UPN "Veteran" Jakarta.',
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/mia-wim-2026.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/mia-wim-2026.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/competitions/mia-wim-2026.pdf",
      },
    ],
  },
  trainingPrograms: {
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      {
        id: "ai",
        label: { id: "Kecerdasan Buatan", en: "Artificial Intelligence" },
      },
      {
        id: "programming",
        label: { id: "Pemrograman & Data", en: "Programming & Data" },
      },
      {
        id: "design",
        label: { id: "Design Thinking", en: "Design Thinking" },
      },
    ],
    items: [
      {
        id: "samsung-sic-batch8",
        portfolioGroup: "training",
        subCategoryId: "ai",
        title: {
          id: "Samsung Innovation Campus Batch 8",
          en: "Samsung Innovation Campus Batch 8",
        },
        organizer: {
          id: "PT Samsung Electronics Indonesia",
          en: "PT Samsung Electronics Indonesia",
        },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Peserta Pelatihan", en: "Program Participant" },
        description: {
          id: "Pelatihan intensif pemrograman Python, dasar-dasar Artificial Intelligence, dan pengembangan solusi teknologi.",
          en: "Intensive training in Python programming, Artificial Intelligence fundamentals, and technology solution design.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/samsung-sic-batch8.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/samsung-sic-batch8.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/samsung-sic-batch8.pdf",
      },
      {
        id: "samsung-sic-batch8-iot",
        portfolioGroup: "training",
        subCategoryId: "programming",
        title: {
          id: "Samsung Innovation Campus Batch 8 — Stage 2: Internet of Things",
          en: "Samsung Innovation Campus Batch 8 — Stage 2: Internet of Things",
        },
        organizer: {
          id: "PT Samsung Electronics Indonesia",
          en: "PT Samsung Electronics Indonesia",
        },
        date: { id: "1 Desember 2026", en: "December 1, 2026" },
        achievement: {
          id: "Selesai (22 Jam — Skor Akhir Individu 84)",
          en: "Completed (22 Hours — Individual Final Score 84)",
        },
        description: {
          id: "Menyelesaikan Stage 2: Internet of Things – Device and Hardware Discovery (22 jam) meliputi ESP32, sensor input/output, komunikasi serial, MQTT & HiveMQ, Python Dashboard, dan Mini IoT Project.",
          en: "Completed Stage 2: Internet of Things – Device and Hardware Discovery (22 hours) covering ESP32, input/output sensors, serial communication, MQTT & HiveMQ, Python Dashboard, and a Mini IoT Project.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/samsung-sic-batch8-iot.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/samsung-sic-batch8-iot.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/samsung-sic-batch8-iot.pdf",
      },
      {
        id: "samsung-sft-2026",
        portfolioGroup: "training",
        subCategoryId: "design",
        title: {
          id: "Samsung Solve for Tomorrow 2026 — Design Thinking",
          en: "Samsung Solve for Tomorrow 2026 — Design Thinking",
        },
        organizer: {
          id: "PT Samsung Electronics Indonesia",
          en: "PT Samsung Electronics Indonesia",
        },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Peserta Workshop", en: "Workshop Participant" },
        description: {
          id: "Workshop Design Thinking untuk merumuskan inovasi teknologi yang berpusat pada pengguna.",
          en: "Design Thinking workshop focused on framing human-centered technology innovations.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/samsung-sft-2026.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/samsung-sft-2026.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/samsung-sft-2026.pdf",
      },
      {
        id: "dicoding-dasar-ai",
        portfolioGroup: "training",
        subCategoryId: "ai",
        title: { id: "Belajar Dasar AI", en: "AI Fundamentals (Dicoding)" },
        organizer: { id: "Dicoding Indonesia", en: "Dicoding Indonesia" },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Lulus Kelas", en: "Course Graduate" },
        description: {
          id: "Menyelesaikan kursus dasar-dasar Artificial Intelligence, Machine Learning, Deep Learning, dan etika AI.",
          en: "Completed foundational coursework in Artificial Intelligence, Machine Learning, Deep Learning, and AI ethics.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/dicoding-dasar-ai.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/dicoding-dasar-ai.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/dicoding-dasar-ai.pdf",
      },
      {
        id: "schematics-its-2025",
        portfolioGroup: "training",
        subCategoryId: "programming",
        title: {
          id: "Bootcamp Advance: Schematics ITS",
          en: "Bootcamp Advance: Schematics ITS",
        },
        organizer: {
          id: "Institut Teknologi Sepuluh Nopember (ITS)",
          en: "Institut Teknologi Sepuluh Nopember (ITS)",
        },
        date: { id: "2025", en: "2025" },
        achievement: { id: "Peserta Bootcamp", en: "Bootcamp Participant" },
        description: {
          id: "Bootcamp pemrograman intensif bahasa Go dan pemecahan masalah algoritmik tingkat lanjut.",
          en: "Intensive programming bootcamp covering Go language and advanced algorithmic problem solving.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/schematics-its-2025.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/schematics-its-2025.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/schematics-its-2025.pdf",
      },
      {
        id: "hp-life-ai-beginners",
        portfolioGroup: "training",
        subCategoryId: "ai",
        title: { id: "AI for Beginners", en: "AI for Beginners" },
        organizer: { id: "HP LIFE", en: "HP LIFE" },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Selesai", en: "Completed" },
        description: {
          id: "Pelatihan pengenalan konsep kecerdasan buatan, penerapan AI di dunia bisnis, dan pemanfaatan AI secara bertanggung jawab.",
          en: "Introductory training on AI concepts, business applications, and responsible AI practices.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/hp-life-ai-beginners.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/hp-life-ai-beginners.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/hp-life-ai-beginners.pdf",
      },
      {
        id: "ibm-skillsbuild-data-literacy",
        portfolioGroup: "training",
        subCategoryId: "programming",
        title: {
          id: "Data Literacy & Analytics",
          en: "Data Literacy & Analytics",
        },
        organizer: { id: "IBM SkillsBuild", en: "IBM SkillsBuild" },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Selesai", en: "Completed" },
        description: {
          id: "Menyelesaikan program pembelajaran literasi data dan analitik melalui platform IBM SkillsBuild.",
          en: "Completed data literacy and analytics coursework on the IBM SkillsBuild platform.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/ibm-skillsbuild-data-literacy.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/ibm-skillsbuild-data-literacy.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/ibm-skillsbuild-data-literacy.pdf",
      },
      {
        id: "adobe-art-of-prompting",
        portfolioGroup: "training",
        subCategoryId: "ai",
        title: {
          id: "The Art of Prompting",
          en: "The Art of Prompting",
        },
        organizer: { id: "Adobe", en: "Adobe" },
        date: { id: "2026", en: "2026" },
        achievement: { id: "Selesai", en: "Completed" },
        description: {
          id: "Pelatihan teknik perancangan prompt yang efektif untuk produktivitas dan kreasi konten berbasis AI generatif.",
          en: "Training on effective prompt engineering techniques for generative AI productivity and content creation.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/adobe-art-of-prompting.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/adobe-art-of-prompting.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/adobe-art-of-prompting.pdf",
      },
      {
        id: "codeyogi-hour-of-ai",
        portfolioGroup: "training",
        subCategoryId: "ai",
        title: { id: "Hour of AI", en: "Hour of AI" },
        organizer: { id: "CodeYogi", en: "CodeYogi" },
        date: { id: "Tidak tercantum", en: "Not specified" },
        achievement: { id: "Selesai", en: "Completed" },
        description: {
          id: "Menyelesaikan sesi pengenalan kecerdasan buatan Hour of AI yang diselenggarakan oleh CodeYogi.",
          en: "Completed the Hour of AI introductory artificial intelligence session hosted by CodeYogi.",
        },
        thumbPath:
          "/assets/semester-xii-1/certificates/thumbs/codeyogi-hour-of-ai.webp",
        previewPath:
          "/assets/semester-xii-1/certificates/previews/codeyogi-hour-of-ai.webp",
        originalPath:
          "/assets/semester-xii-1/certificates/training/codeyogi-hour-of-ai.pdf",
      },
    ],
  },
  visualDocumentation: {
    videos: [
      {
        id: "video-1",
        src: "/assets/semester-xii-1/videos/optimized/video-1.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-1.webp",
        durationSeconds: 20.8,
        aspectRatio: "9/16",
        featured: true,
        label: { id: "Dokumentasi 01", en: "Documentation 01" },
      },
      {
        id: "video-2",
        src: "/assets/semester-xii-1/videos/optimized/video-2.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-2.webp",
        durationSeconds: 14.0,
        aspectRatio: "9/16",
        featured: false,
        label: { id: "Dokumentasi 02", en: "Documentation 02" },
      },
      {
        id: "video-3",
        src: "/assets/semester-xii-1/videos/optimized/video-3.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-3.webp",
        durationSeconds: 25.18,
        aspectRatio: "9/16",
        featured: false,
        label: { id: "Dokumentasi 03", en: "Documentation 03" },
      },
      {
        id: "video-4",
        src: "/assets/semester-xii-1/videos/optimized/video-4.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-4.webp",
        durationSeconds: 14.74,
        aspectRatio: "9/16",
        featured: false,
        label: { id: "Dokumentasi 04", en: "Documentation 04" },
      },
      {
        id: "video-5",
        src: "/assets/semester-xii-1/videos/optimized/video-5.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-5.webp",
        durationSeconds: 26.43,
        aspectRatio: "9/16",
        featured: false,
        label: { id: "Dokumentasi 05", en: "Documentation 05" },
      },
      {
        id: "video-6",
        src: "/assets/semester-xii-1/videos/optimized/video-6.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-6.webp",
        durationSeconds: 3.8,
        aspectRatio: "16/9",
        featured: false,
        label: { id: "Dokumentasi 06", en: "Documentation 06" },
      },
      {
        id: "video-7",
        src: "/assets/semester-xii-1/videos/optimized/video-7.mp4",
        poster: "/assets/semester-xii-1/videos/posters/poster-7.webp",
        durationSeconds: 5.6,
        aspectRatio: "16/9",
        featured: false,
        label: { id: "Dokumentasi 07", en: "Documentation 07" },
      },
    ],
  },
  closingMessages: {
    personalMessage: { id: "", en: "" },
    parentMessage: {
      id: "Terima kasih yang tulus untuk Mama dan Papa atas doa dan dukungan yang tak pernah putus.",
      en: "Sincere gratitude to Mom and Dad for your endless prayers and unwavering support.",
    },
    teacherMessage: {
      id: "Terima kasih juga untuk Bu Okky, wali kelas saya, atas perhatian dan bimbingan yang tak pernah luntur sepanjang semester ini.",
      en: "Thank you as well to Mrs. Okky, my homeroom teacher, for your care and guidance that never faded throughout this semester.",
    },
    closingStatement: { id: "", en: "" },
  },
};
