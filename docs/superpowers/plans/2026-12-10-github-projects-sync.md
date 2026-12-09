# Curated GitHub Repo Sync -> Supabase Drafts Plan

**Goal:** Allow Nathaviela to sync new non-fork, non-archived GitHub repositories into Supabase `projects` as **Drafts** (`is_published = false`) from `/admin`, without ever overwriting curated projects or cluttering the public homepage until explicitly published.

## Architecture

1. **Schema & Types (`isPublished` / `is_published`):**
   - `supabase/schema.sql`: `is_published boolean not null default true` on `public.projects`.
   - `src/types/portfolio.ts`, `src/lib/sanitize.ts`, `src/lib/portfolio-data.ts`: map and validate `isPublished` (`true` by default for existing/curated projects).
   - `localizePortfolioData` keeps all projects so `/admin` can manage Drafts; `ProjectsSection` filters `p.isPublished !== false` so only Published projects appear publicly.

2. **GitHub Sync (`src/lib/github-sync.ts` & `syncGithubProjects` action):**
   - Fetches `https://api.github.com/users/{username}/repos?sort=updated&per_page=100&type=owner` (5s timeout).
   - Skips `fork`, `archived`, and any repo whose `html_url` matches an existing `githubUrl` (case-insensitive).
   - Maps `language` & `topics` to matching 3D keyboard skill slugs, sets `coverImage` to `https://opengraph.githubassets.com/1/{username}/{repo.name}` (whitelisted in `next.config.mjs`), auto-translates summary/details (`ID -> EN`), and inserts with `is_published = false`.

3. **Admin & Public UI:**
   - `/admin` (`04 Proyek Portofolio`): `"Sinkronkan dari GitHub"` button, `Publik`/`Draft` badges, and `"Tampilkan di Halaman Publik"` toggle.
