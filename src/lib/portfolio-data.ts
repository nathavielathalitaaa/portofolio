import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ExperienceRaw,
  ProjectRaw,
  RawPortfolioData,
  Semester2DataRaw,
  SiteConfigRaw,
  SkillRaw,
} from "@/types/portfolio";

type DbRow = Record<string, unknown>;

function mapSiteConfig(row: DbRow | null): SiteConfigRaw {
  if (!row) return DEFAULT_PORTFOLIO_DATA.config;
  const fallback = DEFAULT_PORTFOLIO_DATA.config;
  const social = (row.social as SiteConfigRaw["social"] | undefined) ?? fallback.social;

  return {
    title: (row.title as SiteConfigRaw["title"]) ?? fallback.title,
    author: (row.author as string) || fallback.author,
    authorFirstName: (row.author_first_name as string) || fallback.authorFirstName,
    authorLastName: (row.author_last_name as string) || fallback.authorLastName,
    tagline: (row.tagline as SiteConfigRaw["tagline"]) ?? fallback.tagline,
    descriptionShort:
      (row.description_short as SiteConfigRaw["descriptionShort"]) ??
      fallback.descriptionShort,
    descriptionLong:
      (row.description_long as SiteConfigRaw["descriptionLong"]) ??
      fallback.descriptionLong,
    email: (row.email as string) || fallback.email,
    siteUrl: (row.site_url as string) || fallback.siteUrl,
    resumeUrl: (row.resume_url as string) ?? fallback.resumeUrl,
    semester1Url: (row.semester1_url as string) || fallback.semester1Url,
    githubUsername: (row.github_username as string) ?? fallback.githubUsername,
    githubRepo: (row.github_repo as string) ?? fallback.githubRepo,
    social: {
      github: social.github ?? fallback.social.github,
      linkedin: social.linkedin ?? fallback.social.linkedin,
      instagram: social.instagram ?? fallback.social.instagram,
      whatsapp: social.whatsapp ?? fallback.social.whatsapp,
    },
    keywords: Array.isArray(row.keywords)
      ? (row.keywords as string[])
      : fallback.keywords,
  };
}

function mapSkills(rows: DbRow[] | null): SkillRaw[] {
  if (!rows || rows.length === 0) return DEFAULT_PORTFOLIO_DATA.skills;
  return rows.map((row, idx) => ({
    id: String(row.id ?? `skill-${idx}`),
    slug: String(row.slug ?? `skill-${idx}`),
    label: String(row.label ?? row.slug ?? ""),
    shortDescription:
      (row.short_description as SkillRaw["shortDescription"]) ?? {
        id: "",
        en: "",
      },
    color: String(row.color ?? "#38bdf8"),
    keyboardColor: String(row.keyboard_color ?? row.color ?? "#1e293b"),
    icon: String(row.icon ?? ""),
    keyboardIcon: String(row.keyboard_icon ?? row.icon ?? ""),
    shortcut: String(row.shortcut ?? ""),
    sortOrder: Number(row.sort_order ?? idx),
  }));
}

function mapExperiences(rows: DbRow[] | null): ExperienceRaw[] {
  if (!rows || rows.length === 0) return DEFAULT_PORTFOLIO_DATA.experiences;
  return rows.map((row, idx) => ({
    id: String(row.id ?? `exp-${idx}`),
    title: (row.title as ExperienceRaw["title"]) ?? { id: "", en: "" },
    company: (row.company as ExperienceRaw["company"]) ?? { id: "", en: "" },
    periods: Array.isArray(row.periods)
      ? (row.periods as ExperienceRaw["periods"])
      : [],
    description: (row.description as ExperienceRaw["description"]) ?? {
      id: [],
      en: [],
    },
    skillSlugs: Array.isArray(row.skill_slugs)
      ? (row.skill_slugs as string[])
      : [],
    credentialUrl: String(row.credential_url ?? ""),
    sortOrder: Number(row.sort_order ?? idx),
  }));
}

function mapProjects(rows: DbRow[] | null): ProjectRaw[] {
  if (!rows || rows.length === 0) return DEFAULT_PORTFOLIO_DATA.projects;
  return rows.map((row, idx) => ({
    id: String(row.id ?? `proj-${idx}`),
    slug: String(row.slug ?? `proj-${idx}`),
    title: String(row.title ?? ""),
    subtitle: (row.subtitle as ProjectRaw["subtitle"]) ?? { id: "", en: "" },
    category: (row.category as ProjectRaw["category"]) ?? { id: "", en: "" },
    year: String(row.year ?? "2026"),
    role: (row.role as ProjectRaw["role"]) ?? { id: "", en: "" },
    summary: (row.summary as ProjectRaw["summary"]) ?? { id: "", en: "" },
    details: (row.details as ProjectRaw["details"]) ?? { id: [], en: [] },
    coverImage: String(row.cover_image ?? ""),
    galleryImages: Array.isArray(row.gallery_images)
      ? (row.gallery_images as string[])
      : [],
    liveUrl: String(row.live_url ?? ""),
    githubUrl: String(row.github_url ?? ""),
    frontendSkills: Array.isArray(row.frontend_skills)
      ? (row.frontend_skills as string[])
      : [],
    backendSkills: Array.isArray(row.backend_skills)
      ? (row.backend_skills as string[])
      : [],
    isPublished: row.is_published !== false,
    sortOrder: Number(row.sort_order ?? idx),
  }));
}

function mapSemester2(rows: DbRow[] | null): Semester2DataRaw {
  const fallback = DEFAULT_PORTFOLIO_DATA.semester2;
  if (!rows || rows.length === 0) return fallback;

  const byKey = new Map<string, unknown>();
  for (const row of rows) {
    if (typeof row.section_key === "string" && row.data !== undefined) {
      byKey.set(row.section_key, row.data);
    }
  }

  return {
    cover: (byKey.get("cover") as Semester2DataRaw["cover"]) ?? fallback.cover,
    refleksiUmum:
      (byKey.get("refleksi_umum") as Semester2DataRaw["refleksiUmum"]) ??
      fallback.refleksiUmum,
    capaianKarakter:
      (byKey.get("capaian_karakter") as Semester2DataRaw["capaianKarakter"]) ??
      fallback.capaianKarakter,
    perbandinganKarakter:
      (byKey.get(
        "perbandingan_karakter"
      ) as Semester2DataRaw["perbandinganKarakter"]) ??
      fallback.perbandinganKarakter,
    tantanganPembelajaran:
      (byKey.get(
        "tantangan_pembelajaran"
      ) as Semester2DataRaw["tantanganPembelajaran"]) ??
      fallback.tantanganPembelajaran,
    portofolioLomba:
      (byKey.get("portofolio_lomba") as Semester2DataRaw["portofolioLomba"]) ??
      fallback.portofolioLomba,
    partisipasi:
      (byKey.get("partisipasi") as Semester2DataRaw["partisipasi"]) ??
      fallback.partisipasi,
    dtpGallery:
      (byKey.get("dtp_gallery") as Semester2DataRaw["dtpGallery"]) ??
      fallback.dtpGallery,
    kesanPesan:
      (byKey.get("kesan_pesan") as Semester2DataRaw["kesanPesan"]) ??
      fallback.kesanPesan,
  };
}

export async function getPortfolioData(
  clientOverride?: SupabaseClient | null
): Promise<RawPortfolioData> {
  try {
    const supabase =
      clientOverride !== undefined
        ? clientOverride
        : await createSupabaseServerClient();

    if (!supabase) {
      return DEFAULT_PORTFOLIO_DATA;
    }

    const [
      configRes,
      skillsRes,
      experiencesRes,
      projectsRes,
      semester2Res,
    ] = await Promise.all([
      supabase.from("site_config").select("*").eq("id", 1).maybeSingle(),
      supabase.from("skills").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("experiences")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("semester2_sections").select("*"),
    ]);

    return {
      config: configRes.error
        ? DEFAULT_PORTFOLIO_DATA.config
        : mapSiteConfig(configRes.data as DbRow | null),
      skills: skillsRes.error
        ? DEFAULT_PORTFOLIO_DATA.skills
        : mapSkills(skillsRes.data as DbRow[] | null),
      experiences: experiencesRes.error
        ? DEFAULT_PORTFOLIO_DATA.experiences
        : mapExperiences(experiencesRes.data as DbRow[] | null),
      projects: projectsRes.error
        ? DEFAULT_PORTFOLIO_DATA.projects
        : mapProjects(projectsRes.data as DbRow[] | null),
      semester2: semester2Res.error
        ? DEFAULT_PORTFOLIO_DATA.semester2
        : mapSemester2(semester2Res.data as DbRow[] | null),
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}
