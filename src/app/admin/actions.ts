"use server";

import { revalidatePath } from "next/cache";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";
import { requireAdminUser } from "@/lib/supabase/server";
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

function revalidatePortfolioPaths() {
  revalidatePath("/", "layout");
  revalidatePath("/semester-2");
  revalidatePath("/admin");
}

function getAdminDb() {
  if (!isSupabaseAdminConfigured()) {
    throw new Error("Supabase admin credentials are not configured.");
  }
  return createSupabaseAdminClient();
}

export async function saveSiteConfig(config: SiteConfigRaw) {
  await requireAdminUser();
  const db = getAdminDb();

  const { error } = await db.from("site_config").upsert(
    {
      id: 1,
      title: config.title,
      author: config.author,
      author_first_name: config.authorFirstName,
      author_last_name: config.authorLastName,
      tagline: config.tagline,
      description_short: config.descriptionShort,
      description_long: config.descriptionLong,
      email: config.email,
      site_url: config.siteUrl,
      resume_url: config.resumeUrl,
      semester1_url: config.semester1Url,
      github_username: config.githubUsername,
      github_repo: config.githubRepo,
      social: config.social,
      keywords: config.keywords,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function upsertSkill(skill: SkillRaw) {
  await requireAdminUser();
  const db = getAdminDb();

  const payload = {
    ...(isUuid(skill.id) ? { id: skill.id } : {}),
    slug: skill.slug.trim().toLowerCase(),
    label: skill.label.trim(),
    short_description: skill.shortDescription,
    color: skill.color,
    keyboard_color: skill.keyboardColor,
    icon: skill.icon,
    keyboard_icon: skill.keyboardIcon,
    shortcut: skill.shortcut,
    sort_order: skill.sortOrder,
    updated_at: new Date().toISOString(),
  };

  const { error } = await db
    .from("skills")
    .upsert(payload, { onConflict: "slug" });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteSkill(idOrSlug: string) {
  await requireAdminUser();
  const db = getAdminDb();

  const query = isUuid(idOrSlug)
    ? db.from("skills").delete().eq("id", idOrSlug)
    : db.from("skills").delete().eq("slug", idOrSlug);

  const { error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function upsertExperience(experience: ExperienceRaw) {
  await requireAdminUser();
  const db = getAdminDb();

  const payload = {
    title: experience.title,
    company: experience.company,
    periods: experience.periods,
    description: experience.description,
    skill_slugs: experience.skillSlugs,
    sort_order: experience.sortOrder,
    updated_at: new Date().toISOString(),
  };

  const { error } = isUuid(experience.id)
    ? await db
        .from("experiences")
        .upsert({ id: experience.id, ...payload }, { onConflict: "id" })
    : await db.from("experiences").insert(payload);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteExperience(id: string) {
  await requireAdminUser();
  const db = getAdminDb();

  const { error } = await db.from("experiences").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function upsertProject(project: ProjectRaw) {
  await requireAdminUser();
  const db = getAdminDb();

  const payload = {
    ...(isUuid(project.id) ? { id: project.id } : {}),
    slug: project.slug.trim().toLowerCase(),
    title: project.title.trim(),
    subtitle: project.subtitle,
    category: project.category,
    year: project.year,
    role: project.role,
    summary: project.summary,
    details: project.details,
    cover_image: project.coverImage,
    gallery_images: project.galleryImages,
    live_url: project.liveUrl,
    github_url: project.githubUrl,
    frontend_skills: project.frontendSkills,
    backend_skills: project.backendSkills,
    sort_order: project.sortOrder,
    updated_at: new Date().toISOString(),
  };

  const { error } = await db
    .from("projects")
    .upsert(payload, { onConflict: "slug" });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteProject(idOrSlug: string) {
  await requireAdminUser();
  const db = getAdminDb();

  const query = isUuid(idOrSlug)
    ? db.from("projects").delete().eq("id", idOrSlug)
    : db.from("projects").delete().eq("slug", idOrSlug);

  const { error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function saveSemester2Section(
  sectionKey: string,
  data: unknown
) {
  await requireAdminUser();
  const db = getAdminDb();

  const { error } = await db.from("semester2_sections").upsert(
    {
      section_key: sectionKey,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "section_key" }
  );

  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function markMessageRead(id: string, isRead: boolean) {
  await requireAdminUser();
  const db = getAdminDb();

  const { error } = await db
    .from("contact_messages")
    .update({ is_read: isRead })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}

export async function deleteMessage(id: string) {
  await requireAdminUser();
  const db = getAdminDb();

  const { error } = await db.from("contact_messages").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePortfolioPaths();
  return { ok: true };
}
