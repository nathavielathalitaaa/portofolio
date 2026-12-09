import type {
  Locale,
  Localized,
  LocalizedPortfolioData,
  RawPortfolioData,
} from "@/types/portfolio";

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
export const DEFAULT_LOCALE: Locale = "id";

export function normalizeLocale(raw?: string | null): Locale {
  if (!raw) return DEFAULT_LOCALE;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === "en") return "en";
  return "id";
}

export function formatExperiencePeriod(
  period: { start: string; end: string },
  presentLabel: string
): string {
  const start = period.start.trim();
  const rawEnd = period.end.trim();
  if (!rawEnd) return start;
  if (rawEnd.toLowerCase() === "present") {
    return `${start} - ${presentLabel}`;
  }
  if (start === rawEnd) {
    return start;
  }
  return `${start} - ${rawEnd}`;
}

function isLocalizedObject<T>(value: unknown): value is Localized<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "en" in value
  );
}

function isNonEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * Picks the value for `locale`, falling back to the opposite language if the
 * requested locale is empty (empty string, empty array, null, or undefined).
 */
export function pickLocalized<T>(
  value: Localized<T> | T,
  locale: Locale
): T {
  if (!isLocalizedObject<T>(value)) {
    return value;
  }

  const primary = value[locale];
  if (isNonEmptyValue(primary)) {
    return primary;
  }

  const fallbackLocale: Locale = locale === "id" ? "en" : "id";
  const fallback = value[fallbackLocale];
  if (isNonEmptyValue(fallback)) {
    return fallback;
  }

  return primary;
}

export function localizePortfolioData(
  raw: RawPortfolioData,
  locale: Locale
): LocalizedPortfolioData {
  return {
    locale,
    config: {
      ...raw.config,
      title: pickLocalized(raw.config.title, locale),
      tagline: pickLocalized(raw.config.tagline, locale),
      descriptionShort: pickLocalized(raw.config.descriptionShort, locale),
      descriptionLong: pickLocalized(raw.config.descriptionLong, locale),
    },
    skills: raw.skills.map((skill) => ({
      ...skill,
      shortDescription: pickLocalized(skill.shortDescription, locale),
    })),
    experiences: raw.experiences.map((exp) => ({
      ...exp,
      title: pickLocalized(exp.title, locale),
      company: pickLocalized(exp.company, locale),
      description: pickLocalized(exp.description, locale),
    })),
    projects: raw.projects.map((project) => ({
      ...project,
      subtitle: pickLocalized(project.subtitle, locale),
      category: pickLocalized(project.category, locale),
      role: pickLocalized(project.role, locale),
      summary: pickLocalized(project.summary, locale),
      details: pickLocalized(project.details, locale),
    })),
    semester2: {
      cover: {
        ...raw.semester2.cover,
        judulKreatif: pickLocalized(raw.semester2.cover.judulKreatif, locale),
      },
      refleksiUmum: {
        ...raw.semester2.refleksiUmum,
        pemahamanDiriSebelumSMK: pickLocalized(
          raw.semester2.refleksiUmum.pemahamanDiriSebelumSMK,
          locale
        ),
        targetHarapanAwalKelasX: pickLocalized(
          raw.semester2.refleksiUmum.targetHarapanAwalKelasX,
          locale
        ),
        nilaiTerbesarSatuSemester: pickLocalized(
          raw.semester2.refleksiUmum.nilaiTerbesarSatuSemester,
          locale
        ),
        fokusPerbaikanSemesterBerikutnya: pickLocalized(
          raw.semester2.refleksiUmum.fokusPerbaikanSemesterBerikutnya,
          locale
        ),
      },
      capaianKarakter: {
        keagamaan: {
          ...raw.semester2.capaianKarakter.keagamaan,
          deskripsi: pickLocalized(
            raw.semester2.capaianKarakter.keagamaan.deskripsi,
            locale
          ),
        },
        kebugaran: {
          ...raw.semester2.capaianKarakter.kebugaran,
          deskripsi: pickLocalized(
            raw.semester2.capaianKarakter.kebugaran.deskripsi,
            locale
          ),
        },
        ketangguhan: {
          ...raw.semester2.capaianKarakter.ketangguhan,
          deskripsi: pickLocalized(
            raw.semester2.capaianKarakter.ketangguhan.deskripsi,
            locale
          ),
        },
      },
      perbandinganKarakter: raw.semester2.perbandinganKarakter.map((item) => ({
        ...item,
        aspek: pickLocalized(item.aspek, locale),
      })),
      tantanganPembelajaran: {
        ringkasanPembelajaranSetahun: pickLocalized(
          raw.semester2.tantanganPembelajaran.ringkasanPembelajaranSetahun,
          locale
        ),
        tantanganList: raw.semester2.tantanganPembelajaran.tantanganList.map(
          (item) => ({
            tantangan: pickLocalized(item.tantangan, locale),
            deskripsi: pickLocalized(item.deskripsi, locale),
            solusi: pickLocalized(item.solusi, locale),
          })
        ),
        skillsDipelajari:
          raw.semester2.tantanganPembelajaran.skillsDipelajari.map((item) => ({
            ...item,
            namaSkill: pickLocalized(item.namaSkill, locale),
            deskripsi: pickLocalized(item.deskripsi, locale),
            project: pickLocalized(item.project, locale),
            alasan: pickLocalized(item.alasan, locale),
          })),
      },
      portofolioLomba: {
        lombaList: raw.semester2.portofolioLomba.lombaList.map((item) => ({
          ...item,
          kategori: pickLocalized(item.kategori, locale),
        })),
      },
      partisipasi: {
        kegiatanAkademikList:
          raw.semester2.partisipasi.kegiatanAkademikList.map((item) => ({
            ...item,
            status: pickLocalized(item.status, locale),
            deskripsi: pickLocalized(item.deskripsi, locale),
          })),
        praPkl: {
          ...raw.semester2.partisipasi.praPkl,
          deskripsi: pickLocalized(
            raw.semester2.partisipasi.praPkl.deskripsi,
            locale
          ),
        },
      },
      dtpGallery: raw.semester2.dtpGallery,
      kesanPesan: {
        ...raw.semester2.kesanPesan,
        pesanUntukOrangTua: pickLocalized(
          raw.semester2.kesanPesan.pesanUntukOrangTua,
          locale
        ),
      },
    },
  };
}
