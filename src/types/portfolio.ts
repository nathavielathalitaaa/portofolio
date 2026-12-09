export type Locale = "id" | "en";

export interface Localized<T> {
  id: T;
  en: T;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  instagram: string;
  whatsapp: string;
}

export interface SiteConfigRaw {
  title: Localized<string>;
  author: string;
  authorFirstName: string;
  authorLastName: string;
  tagline: Localized<string>;
  descriptionShort: Localized<string>;
  descriptionLong: Localized<string>;
  email: string;
  siteUrl: string;
  resumeUrl: string;
  semester1Url: string;
  githubUsername: string;
  githubRepo: string;
  social: SocialLinks;
  keywords: string[];
}

export interface SiteConfigLocalized {
  title: string;
  author: string;
  authorFirstName: string;
  authorLastName: string;
  tagline: string;
  descriptionShort: string;
  descriptionLong: string;
  email: string;
  siteUrl: string;
  resumeUrl: string;
  semester1Url: string;
  githubUsername: string;
  githubRepo: string;
  social: SocialLinks;
  keywords: string[];
}

export interface SkillRaw {
  id: string;
  slug: string;
  label: string;
  shortDescription: Localized<string>;
  color: string;
  keyboardColor: string;
  icon: string;
  keyboardIcon: string;
  shortcut: string;
  sortOrder: number;
}

export interface SkillLocalized {
  id: string;
  slug: string;
  label: string;
  shortDescription: string;
  color: string;
  keyboardColor: string;
  icon: string;
  keyboardIcon: string;
  shortcut: string;
  sortOrder: number;
}

export interface ExperiencePeriod {
  start: string;
  end: string;
}

export interface ExperienceRaw {
  id: string;
  title: Localized<string>;
  company: Localized<string>;
  periods: ExperiencePeriod[];
  description: Localized<string[]>;
  skillSlugs: string[];
  credentialUrl?: string;
  sortOrder: number;
}

export interface ExperienceLocalized {
  id: string;
  title: string;
  company: string;
  periods: ExperiencePeriod[];
  description: string[];
  skillSlugs: string[];
  credentialUrl?: string;
  sortOrder: number;
}

export interface ProjectRaw {
  id: string;
  slug: string;
  title: string;
  subtitle: Localized<string>;
  category: Localized<string>;
  year: string;
  role: Localized<string>;
  summary: Localized<string>;
  details: Localized<string[]>;
  coverImage: string;
  galleryImages: string[];
  liveUrl: string;
  githubUrl: string;
  frontendSkills: string[];
  backendSkills: string[];
  isPublished?: boolean;
  sortOrder: number;
}

export interface ProjectLocalized {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  details: string[];
  coverImage: string;
  galleryImages: string[];
  liveUrl: string;
  githubUrl: string;
  frontendSkills: string[];
  backendSkills: string[];
  isPublished?: boolean;
  sortOrder: number;
}

export interface Semester2CoverRaw {
  judulKreatif: Localized<string>;
  namaSiswa: string;
  nis: string;
  kelas: string;
  fotoDiriPath: string;
}

export interface Semester2CoverLocalized {
  judulKreatif: string;
  namaSiswa: string;
  nis: string;
  kelas: string;
  fotoDiriPath: string;
}

export interface Semester2RefleksiUmumRaw {
  pemahamanDiriSebelumSMK: Localized<string>;
  targetHarapanAwalKelasX: Localized<string>;
  nilaiTerbesarSatuSemester: Localized<string>;
  fokusPerbaikanSemesterBerikutnya: Localized<string>;
  galleryImages: string[];
}

export interface Semester2RefleksiUmumLocalized {
  pemahamanDiriSebelumSMK: string;
  targetHarapanAwalKelasX: string;
  nilaiTerbesarSatuSemester: string;
  fokusPerbaikanSemesterBerikutnya: string;
  galleryImages: string[];
}

export interface Semester2CapaianKarakterRaw {
  keagamaan: {
    deskripsi: Localized<string>;
    fotoPath: string;
  };
  kebugaran: {
    beepTest: string;
    plank: string;
    pushUp: string;
    sitUp: string;
    lariRitmik: string;
    deskripsi: Localized<string>;
    fotoPath: string;
  };
  ketangguhan: {
    deskripsi: Localized<string>;
    fotoPath: string;
  };
}

export interface Semester2CapaianKarakterLocalized {
  keagamaan: {
    deskripsi: string;
    fotoPath: string;
  };
  kebugaran: {
    beepTest: string;
    plank: string;
    pushUp: string;
    sitUp: string;
    lariRitmik: string;
    deskripsi: string;
    fotoPath: string;
  };
  ketangguhan: {
    deskripsi: string;
    fotoPath: string;
  };
}

export interface Semester2PerbandinganItemRaw {
  aspek: Localized<string>;
  semester1: number;
  semester2: number;
}

export interface Semester2PerbandinganItemLocalized {
  aspek: string;
  semester1: number;
  semester2: number;
}

export interface Semester2TantanganItemRaw {
  tantangan: Localized<string>;
  deskripsi: Localized<string>;
  solusi: Localized<string>;
}

export interface Semester2TantanganItemLocalized {
  tantangan: string;
  deskripsi: string;
  solusi: string;
}

export interface Semester2SkillItemRaw {
  namaSkill: Localized<string>;
  deskripsi: Localized<string>;
  project: Localized<string>;
  persentase: number;
  alasan: Localized<string>;
}

export interface Semester2SkillItemLocalized {
  namaSkill: string;
  deskripsi: string;
  project: string;
  persentase: number;
  alasan: string;
}

export interface Semester2TantanganPembelajaranRaw {
  ringkasanPembelajaranSetahun: Localized<string>;
  tantanganList: Semester2TantanganItemRaw[];
  skillsDipelajari: Semester2SkillItemRaw[];
}

export interface Semester2TantanganPembelajaranLocalized {
  ringkasanPembelajaranSetahun: string;
  tantanganList: Semester2TantanganItemLocalized[];
  skillsDipelajari: Semester2SkillItemLocalized[];
}

export interface Semester2LombaItemRaw {
  namaLomba: string;
  kategori: Localized<string>;
  icon: string;
  warna: string;
  gambarPath: string;
  link?: string;
}

export interface Semester2LombaItemLocalized {
  namaLomba: string;
  kategori: string;
  icon: string;
  warna: string;
  gambarPath: string;
  link?: string;
}

export interface Semester2PartisipasiRaw {
  kegiatanAkademikList: Array<{
    namaKegiatan: string;
    status: Localized<string>;
    deskripsi: Localized<string>;
    gambarPath: string;
  }>;
  praPkl: {
    deskripsi: Localized<string>;
    fotoPath: string;
  };
}

export interface Semester2PartisipasiLocalized {
  kegiatanAkademikList: Array<{
    namaKegiatan: string;
    status: string;
    deskripsi: string;
    gambarPath: string;
  }>;
  praPkl: {
    deskripsi: string;
    fotoPath: string;
  };
}

export interface Semester2DtpGalleryItem {
  src: string;
  label: string;
  ratio: number;
  type: "image" | "video";
}

export interface Semester2KesanPesanRaw {
  pesanUntukOrangTua: Localized<string>;
  fotoBersamaOrangTuaPath: string;
}

export interface Semester2KesanPesanLocalized {
  pesanUntukOrangTua: string;
  fotoBersamaOrangTuaPath: string;
}

export interface Semester2DataRaw {
  cover: Semester2CoverRaw;
  refleksiUmum: Semester2RefleksiUmumRaw;
  capaianKarakter: Semester2CapaianKarakterRaw;
  perbandinganKarakter: Semester2PerbandinganItemRaw[];
  tantanganPembelajaran: Semester2TantanganPembelajaranRaw;
  portofolioLomba: {
    lombaList: Semester2LombaItemRaw[];
  };
  partisipasi: Semester2PartisipasiRaw;
  dtpGallery: Semester2DtpGalleryItem[];
  kesanPesan: Semester2KesanPesanRaw;
}

export interface Semester2DataLocalized {
  cover: Semester2CoverLocalized;
  refleksiUmum: Semester2RefleksiUmumLocalized;
  capaianKarakter: Semester2CapaianKarakterLocalized;
  perbandinganKarakter: Semester2PerbandinganItemLocalized[];
  tantanganPembelajaran: Semester2TantanganPembelajaranLocalized;
  portofolioLomba: {
    lombaList: Semester2LombaItemLocalized[];
  };
  partisipasi: Semester2PartisipasiLocalized;
  dtpGallery: Semester2DtpGalleryItem[];
  kesanPesan: Semester2KesanPesanLocalized;
}

export interface RawPortfolioData {
  config: SiteConfigRaw;
  skills: SkillRaw[];
  experiences: ExperienceRaw[];
  projects: ProjectRaw[];
  semester2: Semester2DataRaw;
}

export interface LocalizedPortfolioData {
  locale: Locale;
  config: SiteConfigLocalized;
  skills: SkillLocalized[];
  experiences: ExperienceLocalized[];
  projects: ProjectLocalized[];
  semester2: Semester2DataLocalized;
}

export interface ContactMessageRecord {
  id: string;
  fullName: string;
  email: string;
  message: string;
  ipHash: string;
  isRead: boolean;
  createdAt: string;
}
