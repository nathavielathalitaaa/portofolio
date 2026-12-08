# 3D Portfolio + Integrated Semester 2 + Supabase CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate the portfolio to Next.js 16 + TypeScript matching `Naresh-Khatri/3d-portfolio` (3D interactive keyboard, cosmic theme, GSAP + Motion animations), add full bilingual support (`next-intl` ID/EN across UI and DB content), integrate a visually unified `/semester-2` reflection page (with external link for Semester 1), and wire a Supabase-backed `/admin` CMS ready for Vercel.

**Architecture:** Server Components (`layout.tsx`, `page.tsx`, `semester-2/page.tsx`) fetch bilingual portfolio and Semester 2 data from Supabase (falling back per-section to `src/data/defaults.ts` when unconfigured) and hydrate `PortfolioProvider` + `NextIntlClientProvider` (`NEXT_LOCALE` cookie). Client components—including the `@chibi3d/runtime` 3D keyboard—consume localized data reactively, while `/admin` uses Supabase Auth + `ADMIN_EMAIL` verification, Server Actions with `revalidatePath`, and two-step signed upload URLs (`>4.5 MB` safe on Vercel).

**Tech Stack:** Next.js 16.2.2, React 19, TypeScript 5, Tailwind CSS 3.4, `next-intl`, `@chibi3d/runtime`, Three.js, `@react-three/fiber`, GSAP, `motion`, Lenis, Recharts, `@supabase/supabase-js`, `@supabase/ssr`, Resend, Zod, Vitest (for unit/contract tests).

**Spec:** `docs/superpowers/specs/2026-12-08-3d-portfolio-cms-design.md`

## Global Constraints

- **Framework & Runtime:** Next.js `16.2.2` (App Router), React `19.2.4`, TypeScript `5`, Tailwind CSS `3.4.1`, Node.js `>=20.9.0`, package manager `npm` (`package-lock.json`).
- **MIT Attribution & Assets:** Keep MIT license and credit `Naresh-Khatri/3d-portfolio` in `README.md`/footer; preserve all existing media in `public/assets/` (`HRIS_SINERGI.png`, `BQIS.png`, `DTP_AI_OBJECTOR.png`, `SIMORA.png`, `SAHABATBUKU.png`, `profile.png`, `IDENTITAS_SEMESTER2.png`, competition images, `Compfest.png`, `DTP1`–`DTP11`, `about1`–`about5`, `smk_logo.svg`).
- **Bilingual Everywhere (`next-intl`):** Cookie `NEXT_LOCALE` (`'id'` default or `'en'`), static UI in `messages/id.json` & `messages/en.json`, dynamic DB fields as `{ id, en }` with automatic non-empty fallback.
- **3D Keyboard Contract:** `createKeyboardScene(skills, 6)` requires `1 <= skills.length <= 96`, unique `skill.name` slugs, valid `keycaps.glb` and SVG icons.
- **Security & Vercel Limits:** No public `INSERT` RLS on `contact_messages` (server-only write via `SUPABASE_SERVICE_ROLE_KEY` after Zod + honeypot + DB IP-hash rate limit `<= 5 / 10 min`). Media uploads >4.5 MB use signed upload URLs (`createSignedUploadUrl`, max 50 MB). Admin mutations verify `user.email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()`.
- **Graceful Fallback:** `npm run typecheck`, `npm run lint`, and `npm run build` must succeed cleanly even when Supabase/Resend env vars are unset.

## Review Focus

1. **Missing/partial bilingual fields in DB:** When an admin edits only `id` or only `en` (or leaves one blank), `pickLocalized` must fall back to the non-empty language instead of rendering `""` or `undefined`. (Tested in Task 2)
2. **Invalid `NEXT_LOCALE` cookie or API payload:** Passing `'fr'` or malformed body to `POST /api/locale` or cookie must safely default to `'id'` without crashing SSR. (Tested in Task 2)
3. **Unauthorized or spoofed admin access:** Calling Server Actions, `/api/admin/upload-url`, or `/admin` while unauthenticated or logged in with an email different from `ADMIN_EMAIL` must reject/redirect immediately. (Tested in Task 7 & Task 8)
4. **Contact form spam & missing Resend/Supabase keys:** Honeypot filled, >5 requests per IP-hash in 10 minutes, invalid email, or missing env vars must return proper 400/429/fallback responses without throwing 500. (Tested in Task 7)
5. **3D Keyboard keycap uniqueness & empty state:** Duplicate slugs or >96 skills from DB must be sanitized before passing to `createKeyboardScene`, and missing WebGL must degrade gracefully without blocking the page. (Tested in Task 4)

---

### Task 1: Next.js 16 Scaffold, Dependencies & Template Core Shell

**Files:**
- Modify: `package.json`, `.gitignore`, `.env.example`, `README.md`
- Create: `next.config.mjs`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `src/app/globals.css`
- Create: `public/assets/keyboard/keycaps.glb`, `public/assets/keyboard/logos/*.svg` (ported from `Naresh-Khatri/3d-portfolio` + new SVGs for Nathaviela's stack)
- Remove (after migration): `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/App.css`, `src/index.css`

**Interfaces:**
- Produces: Next.js 16 App Router project with `npm run dev`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` (Vitest), and all 3D keyboard binary/SVG assets in `public/assets/keyboard/`.

- [ ] **Step 1: Backup/preserve `public/assets/` and install Next.js 16 + dependencies**

Install `next@16.2.2`, `react@19.2.4`, `react-dom@19.2.4`, `next-intl`, `next-themes`, `@supabase/supabase-js`, `@supabase/ssr`, `@chibi3d/runtime@0.5.0`, `@gsap/react`, `gsap`, `lenis`, `motion`, `lucide-react`, `react-icons`, `recharts`, `resend`, `zod`, `sass`, `clsx`, `tailwind-merge`, `tailwindcss-animate`, `class-variance-authority`, `@radix-ui/react-dialog`, `@radix-ui/react-label`, `@radix-ui/react-popover`, `@radix-ui/react-scroll-area`, `@radix-ui/react-slot`, `@radix-ui/react-toast`, `@radix-ui/react-tooltip`, `@react-three/fiber`, `three`, `vaul`, `canvas-confetti`, and devDependencies (`typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/three`, `@types/canvas-confetti`, `tailwindcss@^3.4.1`, `postcss`, `eslint`, `eslint-config-next@16.2.2`, `vitest`, `@vitejs/plugin-react`).

- [ ] **Step 2: Configure `next.config.mjs`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, and `.env.example`**

Ensure `next.config.mjs` includes security headers, `images.remotePatterns` for `*.supabase.co`, and omits `cacheComponents: true` so `next-intl` `cookies()` works cleanly in Next.js 16. Configure `vitest.config.ts` with `@/` path alias. Create `.env.example` documenting `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, and optional `RESEND_API_KEY`.

- [ ] **Step 3: Port `src/app/globals.css` and 3D keyboard assets from `Naresh-Khatri/3d-portfolio`**

Download `public/assets/keyboard/keycaps.glb` and existing logo SVGs from `Naresh-Khatri/3d-portfolio`, plus add clean monochrome/brand SVGs in `public/assets/keyboard/logos/` for Nathaviela's stack (`python.svg`, `laravel.svg`, `php.svg`, `fastapi.svg`, `flask.svg`, `mysql.svg`, `opencv.svg`, `yolov8.svg`, `sklearn.svg`, `figma.svg`, `vite.svg`, `html.svg`).

- [ ] **Step 4: Verify tooling & Vitest smoke test**

Create `src/lib/smoke.test.ts` verifying `tsconfig` `@/` alias resolution, run `npm test`, and confirm `npx tsc --noEmit` runs.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json next.config.mjs tsconfig.json tailwind.config.ts postcss.config.mjs eslint.config.mjs vitest.config.ts .env.example src/app/globals.css public/assets/keyboard src/lib/smoke.test.ts
git commit -m "chore: scaffold Next.js 16, Tailwind, Vitest, and 3D keyboard assets"
```

---

### Task 2: Bilingual System (`next-intl`), Types & Nathaviela Default Data

**Files:**
- Create: `src/types/portfolio.ts`, `src/lib/i18n-utils.ts`, `src/i18n/request.ts`, `messages/id.json`, `messages/en.json`, `src/data/defaults.ts`, `src/app/api/locale/route.ts`
- Test: `src/lib/i18n-utils.test.ts`, `src/app/api/locale/route.test.ts`

**Interfaces:**
- Produces:
  - `type Locale = 'id' | 'en'`
  - `type Localized<T> = { id: T; en: T }`
  - `pickLocalized<T>(value: Localized<T> | T, locale: Locale): T`
  - `normalizeLocale(raw?: string | null): Locale`
  - `RawPortfolioData` & `LocalizedPortfolioData` types
  - `DEFAULT_PORTFOLIO_DATA: RawPortfolioData` (all Nathaviela's profile, 18 3D skills, 4 experiences, 5 projects, and all 7 Semester 2 sections in both `id` and `en`)

- [ ] **Step 1: Write failing tests for `pickLocalized`, `normalizeLocale`, and `POST /api/locale`**

```ts
// src/lib/i18n-utils.test.ts
import { describe, expect, it } from "vitest";
import { normalizeLocale, pickLocalized } from "./i18n-utils";

describe("i18n-utils", () => {
  it("normalizes unknown locales to id", () => {
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("id")).toBe("id");
    expect(normalizeLocale("fr")).toBe("id");
    expect(normalizeLocale(undefined)).toBe("id");
  });

  it("falls back to non-empty language when active locale is empty", () => {
    expect(pickLocalized({ id: "Halo", en: "" }, "en")).toBe("Halo");
    expect(pickLocalized({ id: "", en: "Hello" }, "id")).toBe("Hello");
    expect(pickLocalized({ id: ["Satu"], en: [] }, "en")).toEqual(["Satu"]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/i18n-utils.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/types/portfolio.ts`, `src/lib/i18n-utils.ts`, `src/i18n/request.ts`, `src/app/api/locale/route.ts`, `messages/id.json`, `messages/en.json`, and `src/data/defaults.ts`**

Ensure `DEFAULT_PORTFOLIO_DATA` contains accurate Indonesian and English translations for every item from `src/data/projects.js` and `src/data/semester2Data.js`, plus 18 unique keyboard skills (`react`, `nextjs`, `js`, `ts`, `tailwind`, `vite`, `laravel`, `php`, `fastapi`, `flask`, `mysql`, `postgres`, `python`, `yolov8`, `opencv`, `sklearn`, `git`, `figma`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/lib/i18n-utils.test.ts src/app/api/locale/route.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/portfolio.ts src/lib/i18n-utils.ts src/lib/i18n-utils.test.ts src/i18n/request.ts messages/ src/data/defaults.ts src/app/api/locale/
git commit -m "feat: add next-intl bilingual system and Nathaviela default dataset"
```

---

### Task 3: Supabase Schema, Clients, Data Loader & Seed SQL

**Files:**
- Create: `supabase/schema.sql`, `supabase/seed.sql`, `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/admin.ts`, `src/lib/portfolio-data.ts`
- Test: `src/lib/portfolio-data.test.ts`

**Interfaces:**
- Consumes: `RawPortfolioData`, `DEFAULT_PORTFOLIO_DATA` from Task 2.
- Produces:
  - `getPortfolioData(): Promise<RawPortfolioData>` (reads Supabase tables in parallel, falls back per-section to `DEFAULT_PORTFOLIO_DATA` when env vars are missing or tables return empty/error)
  - `createSupabaseServerClient()` (cookie-based SSR auth client)
  - `createSupabaseAdminClient()` (service-role client for verified admin writes & `/api/send`)
  - `requireAdminUser(): Promise<{ email: string }>` (throws/redirects if unauthenticated or email !== `ADMIN_EMAIL`)

- [ ] **Step 1: Write failing test for `getPortfolioData()` fallback & partial-table merge**

Assert that when `NEXT_PUBLIC_SUPABASE_URL` is unset, `getPortfolioData()` returns `DEFAULT_PORTFOLIO_DATA` without throwing, and when a Supabase client returns partial rows (e.g., empty `skills`), it falls back to `DEFAULT_PORTFOLIO_DATA.skills`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/portfolio-data.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `supabase/schema.sql`, `supabase/seed.sql`, Supabase helpers, and `src/lib/portfolio-data.ts`**

In `supabase/schema.sql`, enable RLS on all 6 tables, allow public `SELECT` only on `site_config`, `skills`, `experiences`, `projects`, `semester2_sections`, and create **zero** public policies on `contact_messages`. Add `portfolio-media` storage bucket SQL with 50 MB limit and image/video MIME whitelist.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/portfolio-data.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add supabase/ src/lib/supabase/ src/lib/portfolio-data.ts src/lib/portfolio-data.test.ts
git commit -m "feat: add Supabase schema, seed data, and resilient portfolio data loader"
```

---

### Task 4: Port 3D Keyboard, Cosmic UI Primitives & Site Chrome (`Header`, `Footer`, `Providers`)

**Files:**
- Create: `src/lib/utils.ts`, `src/lib/scene-health.ts`, `src/lib/github-stars.ts`, `src/hooks/use-media-query.tsx`, `src/hooks/use-mouse.tsx`, `src/hooks/use-throttle.tsx`, `src/hooks/use-perf-profile.tsx`, `src/hooks/use-devtools-open.tsx`
- Create: `src/contexts/portfolio-context.tsx`, `src/components/providers.tsx`, `src/components/theme-provider.tsx`, `src/components/smooth-scroll.tsx`, `src/components/particles.tsx`, `src/components/reveal-animations.tsx`, `src/components/scroll-down-icon.tsx`, `src/components/nyan-cat.tsx`, `src/components/app-overlays.tsx`, `src/components/site-frame.tsx`
- Create: `src/components/ui/*` (Port Shadcn + Aceternity primitives: `button.tsx`, `card.tsx`, `dialog.tsx`, `drawer.tsx`, `responsive-dialog.tsx`, `scroll-area.tsx`, `tooltip.tsx`, `toast.tsx`, `toaster.tsx`, `use-toast.ts`, `badge.tsx`, `label.tsx`, `input` / `ace-input.tsx`, `ace-textarea.tsx`, `floating-dock.tsx`, `section-wrapper.tsx`, `typography.tsx`, `ElasticCursor.tsx`, `scroll-progress.tsx`, `animated-modal.tsx`, `shadcn-io/github-stars-button/index.tsx`, `shadcn-io/sliding-number/index.tsx`)
- Create: `src/components/preloader/*`, `src/components/theme/funny-theme-toggle.tsx`, `src/components/header/*`, `src/components/footer/*`, `src/components/social/social-media-icons.tsx`, `src/components/language-switcher.tsx`
- Create: `src/components/keyboard/*` (`scene.ts`, `keyboard-scene.tsx`, `input.ts`, `motion.ts`, `key-well.ts`, `counter-model.ts`, `counter-motion.ts`, `adaptive-graphics.ts`, `use-adaptive-graphics.ts`, `use-keyboard-counts.ts`, `use-keyboard-sounds.ts`, `wear.ts`, `heading-metrics.json`), `src/components/animated-background.tsx`
- Test: `src/components/keyboard/keyboard-sanitize.test.ts`

**Interfaces:**
- Consumes: `RawPortfolioData`, `pickLocalized` from Task 2.
- Produces: `usePortfolio(): LocalizedPortfolioData`, `LanguageSwitcher` (`ID | EN` toggle calling `POST /api/locale` + `router.refresh()`), `SiteFrame` (renders bare chrome for `/admin*`), `AnimatedBackground` + `KeyboardScene` wired to `usePortfolio().skills`.

- [ ] **Step 1: Write failing test for `sanitizeKeyboardSkills(skills)`**

Verify duplicate `name` slugs are deduplicated, empty arrays fall back safely, and arrays >96 items are capped at 96 before `createKeyboardScene` runs.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/components/keyboard/keyboard-sanitize.test.ts`
Expected: FAIL.

- [ ] **Step 3: Port UI primitives, Preloader, Header (with `LanguageSwitcher` + Nav links including `/semester-2` & external Semester 1), Footer, `SiteFrame`, and 3D Keyboard components**

Wire `Header` Nav links (`/#hero`, `/#skills`, `/#experience`, `/#projects`, `/semester-2`, external Semester 1 URL from `config.semester1Url`, `/#contact`) using `next-intl` translations. Ensure `SiteFrame` returns bare `<>{children}</>` when `pathname.startsWith('/admin')`. Wire `KeyboardScene` to `usePortfolio().skills` instead of static `SKILLS`.

- [ ] **Step 4: Run test and `tsc --noEmit` to verify**

Run: `npm test -- src/components/keyboard/keyboard-sanitize.test.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ src/contexts/ src/hooks/ src/lib/
git commit -m "feat: port 3D keyboard, cosmic UI primitives, bilingual header, and SiteFrame"
```

---

### Task 5: Homepage (`/`) Sections & Root Layout

**Files:**
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`
- Create: `src/components/sections/section-header.tsx`, `src/components/sections/hero.tsx`, `src/components/sections/skills.tsx`, `src/components/sections/experience.tsx`, `src/components/sections/projects.tsx`, `src/components/sections/contact.tsx`, `src/components/ContactForm.tsx`, `src/components/slide-show.tsx`, `src/components/scrolling-preview.tsx`, `src/components/email-template.tsx`

**Interfaces:**
- Consumes: `getPortfolioData()`, `PortfolioProvider`, `usePortfolio()`, `next-intl` `useTranslations()`.
- Produces: Complete `/` route matching `Naresh-Khatri/3d-portfolio` layout & scroll choreography, with Hero CTAs (`Refleksi Semester 2` → `/semester-2`, optional `Resume` if `resumeUrl` set, `Contact Me` → `#contact`, plus social icons), dynamic 3D Skills section, Experience timeline, Projects modal with `SlideShow` + skill `FloatingDock`, and Contact form with honeypot field.

- [ ] **Step 1: Implement `src/app/layout.tsx` and `src/app/page.tsx`**

Load `Space_Grotesk` and `Unbounded`, call `getLocale()` + `getMessages()` + `getPortfolioData()` in `RootLayout`, wrap with `NextIntlClientProvider`, `Providers`, and `SiteFrame`.

- [ ] **Step 2: Implement `HeroSection`, `SkillsSection`, `ExperienceSection`, `ProjectsSection`, `ContactSection`, `ContactForm`, and `not-found.tsx` / `robots.ts` / `sitemap.ts`**

Ensure all copy uses `useTranslations()` + `usePortfolio()` so switching `ID | EN` updates every section seamlessly. Include a hidden honeypot input (`website`) in `ContactForm`.

- [ ] **Step 3: Run `npm run typecheck` and `npm run lint`**

Expected: 0 TypeScript errors and 0 ESLint errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx src/app/not-found.tsx src/app/robots.ts src/app/sitemap.ts src/components/sections/ src/components/ContactForm.tsx src/components/slide-show.tsx src/components/scrolling-preview.tsx src/components/email-template.tsx
git commit -m "feat: implement 3D homepage sections and bilingual root layout"
```

---

### Task 6: Redesigned Integrated Semester 2 Page (`/semester-2`)

**Files:**
- Create: `src/app/semester-2/page.tsx`, `src/components/semester2/semester2-view.tsx`, `src/components/semester2/character-chart.tsx`, `src/components/semester2/interactive-letter.tsx`, `src/components/semester2/dtp-gallery.tsx`

**Interfaces:**
- Consumes: `usePortfolio().semester2`, `usePortfolio().config.semester1Url`, `useTranslations("Semester2")`, `Particles`.
- Produces: `/semester-2` route styled with the exact cosmic dark/light glassmorphic aesthetic (`Unbounded` + `Space Grotesk`, `bg-card/70 backdrop-blur-md`, `border-border`), containing all 7 reflection sections:
  1. Cover / Identity + `SMT 1 → SMT 2` animated progress bar + external button to Semester 1 (`Gamma ↗`)
  2. Refleksi Umum (4 cards + `about3.jpeg`, `about5.jpeg`)
  3. Capaian Karakter (Recharts `LineChart` S1 vs S2 + 7 score cards + optional Keagamaan/Kebugaran/Ketangguhan notes & photos when filled)
  4. Tantangan & Pembelajaran (summary banner + 4 challenge/solution cards + 4 skill progress cards)
  5. Portofolio Lomba (interactive category filter + 7 competition cards with links + stats bar)
  6. Partisipasi & Galeri DTP (`COMPFEST` highlight + optional Pra-PKL + 11-item responsive photo/video masonry gallery with modal preview)
  7. Kesan & Pesan (interactive "Incoming Call / Message" card styled in dark/light theme + optional parent photo)

- [ ] **Step 1: Build modular Semester 2 components (`character-chart.tsx`, `interactive-letter.tsx`, `dtp-gallery.tsx`, `semester2-view.tsx`)**

Ensure every label and heading uses `useTranslations("Semester2")` and every data field reads from `usePortfolio().semester2` (so both `ID | EN` and `/admin` edits work live).

- [ ] **Step 2: Create `src/app/semester-2/page.tsx`**

Server Component rendering `<Semester2View />`.

- [ ] **Step 3: Run `npm run typecheck` and `npm run lint`**

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/app/semester-2/ src/components/semester2/
git commit -m "feat: add redesigned cosmic-themed Semester 2 reflection page"
```

---

### Task 7: Contact API (`POST /api/send`) & Admin Signed Upload URL API (`POST /api/admin/upload-url`)

**Files:**
- Create: `src/app/api/send/route.ts`, `src/app/api/admin/upload-url/route.ts`
- Test: `src/app/api/send/route.test.ts`, `src/app/api/admin/upload-url/route.test.ts`

**Interfaces:**
- Produces:
  - `POST /api/send`: Zod validation (`fullName`, `email`, `message`, `website` honeypot), SHA-256 `ip_hash` rate-limit (`<= 5` per 10 min in `contact_messages`), service-role insert to `contact_messages`, optional Resend email.
  - `POST /api/admin/upload-url`: Verifies authenticated Supabase user & `ADMIN_EMAIL` match, validates filename/MIME (`image/*`, `video/mp4`, `video/webm`) and file size (`<= 50 MB`), returns `{ signedUrl, token, path, publicUrl }`.

- [ ] **Step 1: Write failing tests for `/api/send` (honeypot, invalid email, rate limit 429, fallback) and `/api/admin/upload-url` (401 unauthenticated, 403 wrong email, 400 invalid MIME)**

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/app/api/`
Expected: FAIL.

- [ ] **Step 3: Implement `src/app/api/send/route.ts` and `src/app/api/admin/upload-url/route.ts`**

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/app/api/`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/send/ src/app/api/admin/
git commit -m "feat: add hardened contact API with DB rate limiting and signed upload URL endpoint"
```

---

### Task 8: Admin CMS (`/admin/login` & `/admin` Bilingual Dashboard)

**Files:**
- Create: `src/app/admin/layout.tsx`, `src/app/admin/login/page.tsx`, `src/app/admin/page.tsx`, `src/app/admin/actions.ts`
- Create: `src/components/admin/admin-dashboard.tsx`, `src/components/admin/media-uploader.tsx`, `src/components/admin/bilingual-field.tsx`
- Test: `src/app/admin/actions.test.ts`

**Interfaces:**
- Consumes: `requireAdminUser()`, `createSupabaseAdminClient()`, `getPortfolioData()`, `POST /api/admin/upload-url`.
- Produces:
  - Server Actions (`saveSiteConfig`, `upsertSkill`, `deleteSkill`, `upsertExperience`, `deleteExperience`, `upsertProject`, `deleteProject`, `saveSemester2Section`, `markMessageRead`, `deleteMessage`) — every action verifies `requireAdminUser()` and calls `revalidatePath("/", "layout")` + `revalidatePath("/semester-2")`.
  - Clean tabbed `/admin` UI (Profil & Sosial, Skills 3D, Pengalaman, Proyek, Semester 2, Kotak Masuk) with side-by-side `ID` / `EN` inputs and direct Supabase Storage media uploader (`MediaUploader`).

- [ ] **Step 1: Write failing test for `assertAdminEmail(email, adminEnv)` & Server Action auth guard**

Verify that missing session or mismatched email throws `Unauthorized` before touching Supabase writes.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/app/admin/actions.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `/admin/login`, `/admin/layout.tsx`, `actions.ts`, and `/admin` dashboard components**

Show a clear setup banner in `/admin/login` if `NEXT_PUBLIC_SUPABASE_URL` is not yet configured.

- [ ] **Step 4: Run test and `npm run typecheck`**

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/admin/ src/components/admin/
git commit -m "feat: add bilingual /admin CMS dashboard with Supabase Auth and media uploader"
```

---

### Task 9: Cleanup Legacy Vite Files, Documentation & End-to-End Verification

**Files:**
- Remove: `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/App.css`, `src/index.css`, `src/components/Hero.jsx`, `src/components/About.jsx`, `src/components/Contact.jsx`, `src/components/Footer.jsx`, `src/components/Navbar.jsx`, `src/components/Portfolio.jsx`, `src/components/PerjalananBelajar.jsx`, `src/components/LanyardNav.jsx`, `src/components/Stack.tsx`, `src/components/InfiniteMenu.tsx`, `src/pages/Semester1.jsx`, `src/pages/Semester2.jsx`, `src/data/projects.js`, `src/data/semester2Data.js`
- Modify: `README.md` (Vercel + Supabase setup guide + MIT credit to `Naresh-Khatri/3d-portfolio`)

- [ ] **Step 1: Remove legacy Vite/React-Router files no longer used by Next.js**

Keep `public/assets/*` untouched so all existing images/videos remain available.

- [ ] **Step 2: Update `README.md` with clear Indonesian setup instructions (Supabase SQL, Auth user, Storage bucket, Vercel env vars)**

- [ ] **Step 3: Run full verification suite (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`)**

Expected: All pass with exit code 0.

- [ ] **Step 4: Start production/dev server and visually verify `/`, `/semester-2`, `ID | EN` toggle, and `/admin/login` in browser**

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: remove legacy Vite files, update README, and verify production build"
```
