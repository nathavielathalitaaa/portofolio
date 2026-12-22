"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  fetchGithubUserRepos,
  mapGithubReposToDraftProjects,
} from "@/lib/github-sync";
import { getPortfolioData } from "@/lib/portfolio-data";
import {
  translateLocalizedList,
  translateLocalizedText,
  translateSemester2SectionData,
} from "@/lib/auto-translate";
import {
  ExperienceSchema,
  ProjectSchema,
  Semester2SectionDataSchema,
  Semester2SectionKeySchema,
  SiteConfigSchema,
  SkillSchema,
} from "@/lib/sanitize";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";
import {
  createSupabaseServerClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import type {
  ExperienceRaw,
  ProjectRaw,
  SiteConfigRaw,
  SkillRaw,
} from "@/types/portfolio";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value?: string): boolean {
  return Boolean(value && UUID_REGEX.test(value));
}

function isMissingColumnError(
  err: { code?: string; message?: string } | null | undefined
): boolean {
  return err?.code === "42703" || err?.code === "PGRST204";
}

function revalidatePortfolioPaths() {
  revalidatePath("/", "layout");
  revalidatePath("/xi-semester-2");
  revalidatePath("/semester-2");
  revalidatePath("/admin");
}

function getAdminDb() {
  if (!isSupabaseAdminConfigured()) {
    throw new Error("Database service unavailable.");
  }
  return createSupabaseAdminClient();
}

export async function saveSiteConfig(config: SiteConfigRaw) {
  await requireAdminUser();
  const parsed = SiteConfigSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error("Invalid site configuration payload.");
  }

  const valid = parsed.data;
  const [title, tagline, descriptionShort, descriptionLong] = await Promise.all(
    [
      translateLocalizedText(valid.title),
      translateLocalizedText(valid.tagline),
      translateLocalizedText(valid.descriptionShort),
      translateLocalizedText(valid.descriptionLong),
    ]
  );

  const db = getAdminDb();

  const { error } = await db.from("site_config").upsert(
    {
      id: 1,
      title,
      author: valid.author,
      author_first_name: valid.authorFirstName,
      author_last_name: valid.authorLastName,
      tagline,
      description_short: descriptionShort,
      description_long: descriptionLong,
      email: valid.email,
      site_url: valid.siteUrl,
      resume_url: valid.resumeUrl,
      semester1_url: valid.semester1Url,
      github_username: valid.githubUsername,
      github_repo: valid.githubRepo,
      social: valid.social,
      keywords: valid.keywords,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error("Failed to save site configuration.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function upsertSkill(skill: SkillRaw) {
  await requireAdminUser();
  const parsed = SkillSchema.safeParse(skill);
  if (!parsed.success) {
    throw new Error("Invalid skill payload.");
  }

  const valid = parsed.data;
  const shortDescription = await translateLocalizedText(valid.shortDescription);
  const db = getAdminDb();

  const payload = {
    ...(isUuid(valid.id) ? { id: valid.id } : {}),
    slug: valid.slug,
    label: valid.label,
    short_description: shortDescription,
    color: valid.color,
    keyboard_color: valid.keyboardColor,
    icon: valid.icon,
    keyboard_icon: valid.keyboardIcon,
    shortcut: valid.shortcut,
    sort_order: valid.sortOrder,
    updated_at: new Date().toISOString(),
  };

  const { error } = await db
    .from("skills")
    .upsert(payload, { onConflict: "slug" });

  if (error) {
    throw new Error("Failed to save skill.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteSkill(idOrSlug: string) {
  await requireAdminUser();
  const parsed = z.string().trim().min(1).max(100).safeParse(idOrSlug);
  if (!parsed.success) {
    throw new Error("ID item tidak valid.");
  }
  const target = parsed.data;
  const db = getAdminDb();

  const query = isUuid(target)
    ? db.from("skills").delete().eq("id", target)
    : db.from("skills").delete().eq("slug", target.toLowerCase());

  const { error } = await query;
  if (error) {
    throw new Error("Failed to delete skill.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function upsertExperience(experience: ExperienceRaw) {
  await requireAdminUser();
  const parsed = ExperienceSchema.safeParse(experience);
  if (!parsed.success) {
    throw new Error("Invalid experience payload.");
  }

  const valid = parsed.data;
  const [title, company, description] = await Promise.all([
    translateLocalizedText(valid.title),
    translateLocalizedText(valid.company),
    translateLocalizedList(valid.description),
  ]);
  const db = getAdminDb();

  const payload = {
    title,
    company,
    periods: valid.periods,
    description,
    skill_slugs: valid.skillSlugs,
    credential_url: valid.credentialUrl,
    sort_order: valid.sortOrder,
    updated_at: new Date().toISOString(),
  };

  let { error } = isUuid(valid.id)
    ? await db
        .from("experiences")
        .upsert({ id: valid.id, ...payload }, { onConflict: "id" })
    : await db.from("experiences").insert(payload);

  if (isMissingColumnError(error)) {
    const { credential_url: _omitted, ...legacyPayload } = payload;
    void _omitted;
    const retry = isUuid(valid.id)
      ? await db
          .from("experiences")
          .upsert({ id: valid.id, ...legacyPayload }, { onConflict: "id" })
      : await db.from("experiences").insert(legacyPayload);
    error = retry.error;
  }

  if (error) {
    throw new Error("Failed to save experience.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteExperience(id: string) {
  await requireAdminUser();
  const parsed = z.string().trim().min(1).max(100).safeParse(id);
  if (!parsed.success) {
    throw new Error("ID item tidak valid.");
  }
  const target = parsed.data;
  const db = getAdminDb();

  const { error } = await db.from("experiences").delete().eq("id", target);
  if (error) {
    throw new Error("Failed to delete experience.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function upsertProject(project: ProjectRaw) {
  await requireAdminUser();
  const parsed = ProjectSchema.safeParse(project);
  if (!parsed.success) {
    throw new Error("Invalid project payload.");
  }

  const valid = parsed.data;
  const [subtitle, category, role, summary, details] = await Promise.all([
    translateLocalizedText(valid.subtitle),
    translateLocalizedText(valid.category),
    translateLocalizedText(valid.role),
    translateLocalizedText(valid.summary),
    translateLocalizedList(valid.details),
  ]);
  const db = getAdminDb();

  const payload = {
    ...(isUuid(valid.id) ? { id: valid.id } : {}),
    slug: valid.slug,
    title: valid.title,
    subtitle,
    category,
    year: valid.year,
    role,
    summary,
    details,
    cover_image: valid.coverImage,
    gallery_images: valid.galleryImages,
    live_url: valid.liveUrl,
    github_url: valid.githubUrl,
    frontend_skills: valid.frontendSkills,
    backend_skills: valid.backendSkills,
    is_published: valid.isPublished,
    sort_order: valid.sortOrder,
    updated_at: new Date().toISOString(),
  };

  let { error } = await db
    .from("projects")
    .upsert(payload, { onConflict: "slug" });

  if (isMissingColumnError(error)) {
    const { is_published: _omitted, ...legacyPayload } = payload;
    void _omitted;
    const retry = await db
      .from("projects")
      .upsert(legacyPayload, { onConflict: "slug" });
    error = retry.error;
  }

  if (error) {
    throw new Error("Failed to save project.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function syncGithubProjects(): Promise<{
  ok: true;
  importedCount: number;
  drafts: ProjectRaw[];
}> {
  await requireAdminUser();
  const portfolio = await getPortfolioData();
  const username =
    portfolio.config.githubUsername?.trim() || "nathavielathalitaaa";

  const repos = await fetchGithubUserRepos(username);
  const rawDrafts = mapGithubReposToDraftProjects(
    repos,
    portfolio.projects,
    username
  );

  if (rawDrafts.length === 0) {
    return { ok: true, importedCount: 0, drafts: [] };
  }

  const db = getAdminDb();
  const translatedDrafts: ProjectRaw[] = [];

  for (const draft of rawDrafts) {
    const [subtitle, category, role, summary, details] = await Promise.all([
      translateLocalizedText(draft.subtitle),
      translateLocalizedText(draft.category),
      translateLocalizedText(draft.role),
      translateLocalizedText(draft.summary),
      translateLocalizedList(draft.details),
    ]);

    const translated: ProjectRaw = {
      ...draft,
      subtitle,
      category,
      role,
      summary,
      details,
      isPublished: false,
    };

    const projectRow = {
      slug: translated.slug,
      title: translated.title,
      subtitle: translated.subtitle,
      category: translated.category,
      year: translated.year,
      role: translated.role,
      summary: translated.summary,
      details: translated.details,
      cover_image: translated.coverImage,
      gallery_images: translated.galleryImages,
      live_url: translated.liveUrl,
      github_url: translated.githubUrl,
      frontend_skills: translated.frontendSkills,
      backend_skills: translated.backendSkills,
      is_published: false,
      sort_order: translated.sortOrder,
      updated_at: new Date().toISOString(),
    };

    let { data: inserted, error } = await db
      .from("projects")
      .upsert(projectRow, { onConflict: "slug" })
      .select("id")
      .maybeSingle();

    if (isMissingColumnError(error)) {
      const { is_published: _omitted, ...legacyProjectRow } = projectRow;
      void _omitted;
      const retry = await db
        .from("projects")
        .upsert(legacyProjectRow, { onConflict: "slug" })
        .select("id")
        .maybeSingle();
      inserted = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error("Failed to import GitHub repositories.");
    }

    translatedDrafts.push({
      ...translated,
      id: inserted?.id || translated.slug,
    });
  }

  revalidatePortfolioPaths();
  return {
    ok: true,
    importedCount: translatedDrafts.length,
    drafts: translatedDrafts,
  };
}

export async function deleteProject(idOrSlug: string) {
  await requireAdminUser();
  const parsed = z.string().trim().min(1).max(100).safeParse(idOrSlug);
  if (!parsed.success) {
    throw new Error("ID item tidak valid.");
  }
  const target = parsed.data;
  const db = getAdminDb();

  const query = isUuid(target)
    ? db.from("projects").delete().eq("id", target)
    : db.from("projects").delete().eq("slug", target.toLowerCase());

  const { error } = await query;
  if (error) {
    throw new Error("Failed to delete project.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function saveSemester2Section(
  sectionKey: string,
  data: unknown
) {
  await requireAdminUser();

  const parsedKey = Semester2SectionKeySchema.safeParse(sectionKey);
  const parsedData = Semester2SectionDataSchema.safeParse(data);
  if (!parsedKey.success || !parsedData.success) {
    throw new Error("Invalid Semester 2 section payload.");
  }

  const translatedData = await translateSemester2SectionData(
    parsedKey.data,
    parsedData.data
  );

  const db = getAdminDb();

  const { error } = await db.from("semester2_sections").upsert(
    {
      section_key: parsedKey.data,
      data: translatedData,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "section_key" }
  );

  if (error) {
    throw new Error("Failed to save Semester 2 section.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function markMessageRead(id: string, isRead: boolean) {
  await requireAdminUser();
  const parsedId = z.string().trim().min(1).max(100).safeParse(id);
  const parsedRead = z.boolean().safeParse(isRead);
  if (!parsedId.success || !parsedRead.success) {
    throw new Error("ID item tidak valid.");
  }
  const target = parsedId.data;
  const readFlag = parsedRead.data;
  const db = getAdminDb();

  const { error } = await db
    .from("contact_messages")
    .update({ is_read: readFlag })
    .eq("id", target);

  if (error) {
    throw new Error("Failed to update message status.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteMessage(id: string) {
  await requireAdminUser();
  const parsed = z.string().trim().min(1).max(100).safeParse(id);
  if (!parsed.success) {
    throw new Error("ID item tidak valid.");
  }
  const target = parsed.data;
  const db = getAdminDb();

  const { error } = await db.from("contact_messages").delete().eq("id", target);
  if (error) {
    throw new Error("Failed to delete message.");
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  revalidatePath("/admin", "layout");
  return { ok: true };
}
