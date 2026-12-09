import { safeHref, sanitizeSlug } from "@/lib/sanitize";
import type { ProjectRaw } from "@/types/portfolio";

export interface GithubRepoSummary {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  topics?: string[];
  fork: boolean;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

const FRONTEND_SKILLS = new Set([
  "react",
  "nextjs",
  "ts",
  "js",
  "tailwind",
  "vite",
  "figma",
]);

const BACKEND_SKILLS = new Set([
  "laravel",
  "php",
  "fastapi",
  "flask",
  "mysql",
  "postgres",
  "python",
  "yolov8",
  "opencv",
  "sklearn",
  "git",
]);

const SKILL_ALIASES: Record<string, string> = {
  react: "react",
  reactjs: "react",
  nextjs: "nextjs",
  next: "nextjs",
  typescript: "ts",
  ts: "ts",
  javascript: "js",
  js: "js",
  tailwind: "tailwind",
  tailwindcss: "tailwind",
  vite: "vite",
  laravel: "laravel",
  php: "php",
  fastapi: "fastapi",
  flask: "flask",
  mysql: "mysql",
  postgres: "postgres",
  postgresql: "postgres",
  python: "python",
  yolov8: "yolov8",
  yolo: "yolov8",
  opencv: "opencv",
  sklearn: "sklearn",
  "scikit-learn": "sklearn",
  git: "git",
  figma: "figma",
};

function normalizeGithubUrl(url?: string | null): string {
  if (!url) return "";
  return url.trim().toLowerCase().replace(/\/+$/, "");
}

function extractSkillSlugs(repo: GithubRepoSummary): {
  frontendSkills: string[];
  backendSkills: string[];
} {
  const tokens = [
    repo.language ?? "",
    ...(Array.isArray(repo.topics) ? repo.topics : []),
  ]
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const frontend = new Set<string>();
  const backend = new Set<string>();

  for (const token of tokens) {
    const mapped = SKILL_ALIASES[token];
    if (!mapped) continue;
    if (FRONTEND_SKILLS.has(mapped)) frontend.add(mapped);
    if (BACKEND_SKILLS.has(mapped)) backend.add(mapped);
  }

  return {
    frontendSkills: Array.from(frontend),
    backendSkills: Array.from(backend),
  };
}

export async function fetchGithubUserRepos(
  username: string
): Promise<GithubRepoSummary[]> {
  const cleanUser = username.trim();
  if (!cleanUser) {
    throw new Error("GitHub username is required.");
  }

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=100&type=owner`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "nathaviela-portfolio-cms",
      },
      signal: AbortSignal.timeout(5000),
    }
  );

  if (!res.ok) {
    throw new Error(`GitHub API responded with status ${res.status}`);
  }

  const json = (await res.json()) as unknown;
  if (!Array.isArray(json)) {
    throw new Error("Unexpected GitHub API response format");
  }

  return json as GithubRepoSummary[];
}

export function mapGithubReposToDraftProjects(
  repos: GithubRepoSummary[],
  existingProjects: ProjectRaw[],
  username: string
): ProjectRaw[] {
  const existingUrls = new Set(
    existingProjects.map((p) => normalizeGithubUrl(p.githubUrl)).filter(Boolean)
  );
  const existingSlugs = new Set(
    existingProjects.map((p) => p.slug.trim().toLowerCase())
  );

  let nextSortOrder =
    existingProjects.reduce((max, p) => Math.max(max, p.sortOrder), 0) + 1;

  const drafts: ProjectRaw[] = [];

  for (const repo of repos) {
    if (repo.fork || repo.archived) continue;

    const repoUrl = normalizeGithubUrl(repo.html_url);
    if (!repoUrl || existingUrls.has(repoUrl)) continue;

    let slug = sanitizeSlug(repo.name);
    if (!slug) continue;
    if (existingSlugs.has(slug)) {
      slug = sanitizeSlug(`${slug}-${repo.id}`);
    }

    const description =
      repo.description?.trim() ||
      `Repositori GitHub ${repo.name} oleh ${username}.`;
    const year = (repo.updated_at || repo.created_at || "2026").slice(0, 4);
    const liveUrl = repo.homepage?.trim() ? safeHref(repo.homepage) : "";
    const { frontendSkills, backendSkills } = extractSkillSlugs(repo);

    drafts.push({
      id: `proj-gh-${slug}`,
      slug,
      title: repo.name,
      subtitle: {
        id: repo.language ? `Proyek ${repo.language}` : "Repositori GitHub",
        en: repo.language ? `${repo.language} Project` : "GitHub Repository",
      },
      category: {
        id: repo.language || "Pengembangan Perangkat Lunak",
        en: repo.language || "Software Development",
      },
      year,
      role: {
        id: "Pemilik & Pengembang",
        en: "Owner & Developer",
      },
      summary: {
        id: description,
        en: description,
      },
      details: {
        id: [
          `Diimpor otomatis dari repositori GitHub ${repo.full_name}.`,
          repo.language ? `Bahasa utama: ${repo.language}.` : "",
        ].filter(Boolean),
        en: [
          `Imported automatically from GitHub repository ${repo.full_name}.`,
          repo.language ? `Primary language: ${repo.language}.` : "",
        ].filter(Boolean),
      },
      coverImage: `https://opengraph.githubassets.com/1/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}`,
      galleryImages: [],
      liveUrl: liveUrl === "#" ? "" : liveUrl,
      githubUrl: repo.html_url,
      frontendSkills,
      backendSkills,
      isPublished: false,
      sortOrder: nextSortOrder++,
    });

    existingUrls.add(repoUrl);
    existingSlugs.add(slug);
  }

  return drafts;
}
