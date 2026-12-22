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
}

export interface CompetitionCategory {
  id: string;
  label: Localized<string>;
}

export interface CompetitionEntry {
  id: string;
  title: Localized<string>;
  categoryId: string;
  organizer: Localized<string>;
  year: string;
  achievement?: Localized<string>;
  imageUrl?: string;
  linkUrl?: string;
}

export interface AcademicActivityEntry {
  id: string;
  title: Localized<string>;
  status: Localized<string>;
  description: Localized<string>;
  mediaUrl?: string;
}

export interface GalleryMediaSlot {
  id: string;
  ratio: number;
  kind: "image" | "video";
  src: string;
  caption: Localized<string>;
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
    categories: CompetitionCategory[];
    items: CompetitionEntry[];
  };
  participationGallery: {
    activities: AcademicActivityEntry[];
    gallery: GalleryMediaSlot[];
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
    photoUrl: "",
  },
  generalReflection: [
    {
      key: "before-smk",
      label: {
        id: "Pemahaman Diri Sebelum SMK",
        en: "Self-Understanding Before Vocational School",
      },
      content: { id: "", en: "" },
    },
    {
      key: "initial-target-xii",
      label: {
        id: "Target & Harapan Awal Kelas XII",
        en: "Initial Grade XII Goals & Expectations",
      },
      content: { id: "", en: "" },
    },
    {
      key: "biggest-achievement",
      label: {
        id: "Pencapaian Terbesar Satu Semester",
        en: "Biggest Achievement in One Semester",
      },
      content: { id: "", en: "" },
    },
    {
      key: "next-focus",
      label: {
        id: "Fokus Perbaikan Berikutnya",
        en: "Next Improvement Focus",
      },
      content: { id: "", en: "" },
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
    challenges: [],
    skills: [],
  },
  competitions: {
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      {
        id: "ai",
        label: { id: "Kecerdasan Buatan", en: "Artificial Intelligence" },
      },
      {
        id: "web",
        label: { id: "Pengembangan Web", en: "Web Development" },
      },
      {
        id: "writing",
        label: { id: "Karya Tulis", en: "Writing & Essay" },
      },
      {
        id: "business",
        label: { id: "Bisnis & Inovasi", en: "Business & Innovation" },
      },
    ],
    items: [],
  },
  participationGallery: {
    activities: [],
    gallery: [
      {
        id: "slot-1",
        ratio: 4 / 3,
        kind: "image",
        src: "",
        caption: { id: "", en: "" },
      },
      {
        id: "slot-2",
        ratio: 3 / 4,
        kind: "image",
        src: "",
        caption: { id: "", en: "" },
      },
      {
        id: "slot-3",
        ratio: 16 / 9,
        kind: "video",
        src: "",
        caption: { id: "", en: "" },
      },
      {
        id: "slot-4",
        ratio: 1,
        kind: "image",
        src: "",
        caption: { id: "", en: "" },
      },
    ],
  },
  closingMessages: {
    personalMessage: { id: "", en: "" },
    parentMessage: { id: "", en: "" },
    teacherMessage: { id: "", en: "" },
    closingStatement: { id: "", en: "" },
  },
};
