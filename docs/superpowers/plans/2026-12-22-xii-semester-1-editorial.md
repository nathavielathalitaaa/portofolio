# XII Semester 1 Editorial Digital Report Implementation Plan

**Goal:** Build `/xii-semester-1` as an editorial long-form digital report integrated into the existing Next.js 16 portfolio, strictly preserving the existing navbar, light/dark theme tokens, `next-intl` bilingual (`id`/`en`) architecture, and GSAP/Motion scroll choreography without adding dependencies or fabricating student data/media.

## File Ownership (Zero Overlap)
- `@data-i18n`: `src/data/xii-semester-1.ts`, `src/data/xii-semester-1.test.ts`, `messages/id.json`, `messages/en.json`.
- `@scaffolder`: `src/components/header/header.tsx`, `src/components/header/nav/index.tsx`, `src/components/preloader/index.tsx`, `src/app/sitemap.ts`, `src/app/xii-semester-1/page.tsx`.
- `@semester2`: `src/components/xii-semester-1/editorial-motion.tsx`, `src/components/xii-semester-1/xii-semester-1-view.tsx`.
- `@verifier`: Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and verify `/xii-semester-1` & `/xi-semester-2` locally.

## Constraints
- **DO NOT PUSH** to GitHub. Start local server for user testing after verification.
- Preserve existing top `<Header />` and sticky sub-navbar structure/dimensions/behavior.
- Keep all media slots and reflection/grade/competition answers as clean, intentional placeholders (no fabricated grades, dates, harvest quantities, awards, or fake photos).
- Full `id` (default) and `en` translations in `messages/{id,en}.json` and `src/data/xii-semester-1.ts`.
