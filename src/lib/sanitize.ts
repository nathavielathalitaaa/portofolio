import { z } from "zod";

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "");
}

export function safeHref(url?: string | null): string {
  if (!url) return "#";
  const cleaned = stripControlChars(url).trim();
  if (!cleaned) return "#";

  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return cleaned;
    }
  } catch {
    // Reject invalid URLs or non-whitelisted schemes
  }

  return "#";
}

export function safeMediaUrl(url?: string | null): string {
  if (!url) return "";
  const cleaned = stripControlChars(url).trim();
  if (!cleaned) return "";

  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return cleaned;
    }
  } catch {
    // Reject invalid URLs or non-whitelisted schemes
  }

  return "";
}

export function safeHexColor(
  color?: string | null,
  fallback = "#38bdf8"
): string {
  if (!color) return fallback;
  const cleaned = color.trim();
  return HEX_COLOR_RE.test(cleaned) ? cleaned : fallback;
}

export function sanitizeSlug(slug: string): string {
  return slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function escapeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

// =========================================================================
// Zod Schemas for Admin CMS Mutations
// =========================================================================

export const LocalizedStringSchema = z.object({
  id: z.string().max(10000),
  en: z.string().max(10000),
});

export const LocalizedStringArraySchema = z.object({
  id: z.array(z.string().max(2000)).max(50),
  en: z.array(z.string().max(2000)).max(50),
});

const optionalSafeHref = z
  .string()
  .max(2000)
  .transform((val) => (val.trim() ? safeHref(val) : ""));

const optionalSafeMediaUrl = z
  .string()
  .max(2000)
  .transform((val) => (val.trim() ? safeMediaUrl(val) : ""));

export const SiteConfigSchema = z.object({
  title: LocalizedStringSchema,
  author: z.string().trim().min(1).max(160),
  authorFirstName: z.string().trim().min(1).max(80),
  authorLastName: z.string().trim().min(1).max(80),
  tagline: LocalizedStringSchema,
  descriptionShort: LocalizedStringSchema,
  descriptionLong: LocalizedStringSchema,
  email: z.string().trim().email().max(254),
  siteUrl: z.string().trim().max(500).transform((v) => safeHref(v)),
  resumeUrl: optionalSafeHref,
  semester1Url: z.string().trim().max(500).transform((v) => safeHref(v)),
  githubUsername: z.string().trim().max(100),
  githubRepo: z.string().trim().max(100),
  social: z.object({
    github: optionalSafeHref,
    linkedin: optionalSafeHref,
    instagram: optionalSafeHref,
    whatsapp: optionalSafeHref,
  }),
  keywords: z.array(z.string().trim().max(80)).max(50),
});

export const SkillSchema = z.object({
  id: z.string().max(100).optional().default(""),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .transform(sanitizeSlug)
    .refine((v) => /^[a-z0-9_-]{1,48}$/.test(v), "Invalid skill slug"),
  label: z.string().trim().min(1).max(80),
  shortDescription: LocalizedStringSchema,
  color: z.string().transform((v) => safeHexColor(v, "#38bdf8")),
  keyboardColor: z.string().transform((v) => safeHexColor(v, "#1e293b")),
  icon: optionalSafeMediaUrl,
  keyboardIcon: optionalSafeMediaUrl,
  shortcut: z.string().trim().max(32),
  sortOrder: z.number().int().min(0).max(9999),
});

export const ExperienceSchema = z.object({
  id: z.string().max(100).optional().default(""),
  title: LocalizedStringSchema,
  company: LocalizedStringSchema,
  periods: z
    .array(
      z.object({
        start: z.string().trim().max(32),
        end: z.string().trim().max(32),
      })
    )
    .max(10),
  description: LocalizedStringArraySchema,
  skillSlugs: z.array(z.string().transform(sanitizeSlug)).max(30),
  credentialUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .transform((val) => (val ? safeHref(val) : "")),
  sortOrder: z.number().int().min(0).max(9999),
});

export const ProjectSchema = z.object({
  id: z.string().max(100).optional().default(""),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .transform(sanitizeSlug)
    .refine((v) => /^[a-z0-9_-]{1,48}$/.test(v), "Invalid project slug"),
  title: z.string().trim().min(1).max(160),
  subtitle: LocalizedStringSchema,
  category: LocalizedStringSchema,
  year: z.string().trim().max(16),
  role: LocalizedStringSchema,
  summary: LocalizedStringSchema,
  details: LocalizedStringArraySchema,
  coverImage: optionalSafeMediaUrl,
  galleryImages: z.array(optionalSafeMediaUrl).max(30),
  liveUrl: optionalSafeHref,
  githubUrl: optionalSafeHref,
  frontendSkills: z.array(z.string().transform(sanitizeSlug)).max(30),
  backendSkills: z.array(z.string().transform(sanitizeSlug)).max(30),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999),
});

export const Semester2SectionKeySchema = z.enum([
  "cover",
  "refleksi_umum",
  "capaian_karakter",
  "perbandingan_karakter",
  "tantangan_pembelajaran",
  "portofolio_lomba",
  "partisipasi",
  "dtp_gallery",
  "kesan_pesan",
]);

export const Semester2SectionDataSchema = z.union([
  z.record(z.string(), z.unknown()),
  z.array(z.unknown()),
]);
