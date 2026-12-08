# Flush `developer_card.json` & PIN-Gated Student ID Card Plan

**Goal:** Align `developer_card.json` flush with the underside of the 3D keyboard during the Contact section and make tapping the card open a PIN-gated Student ID & Competition Registration modal verified server-side.

## Architecture & Security

1. **Server-Side PIN Verification (`POST /api/student-card/verify`):**
   - Validates `{ pin }` with Zod (`/^\d{6}$/`).
   - Compares against `process.env.STUDENT_CARD_PIN || "025707"` using `crypto.timingSafeEqual` (PIN never shipped to client bundles).
   - Enforces a strict **2 wrong attempts per 60 seconds** sliding window per SHA-256 `ip_hash` (in-memory Map + optional `public.pin_attempts` Supabase table with RLS enabled and zero public policies).
   - Returns `401` (`{ error, attemptsRemaining }`) on mismatch, `429` (`{ error, retryAfterSeconds }`) on lockout, and `200` (`{ card: { nama, nis, kelas, sekolah, email, whatsapp, github, linkedin, fotoPath } }`) with `Cache-Control: no-store` on match.

2. **3D Keyboard Underside (`src/components/keyboard/scene.ts`, `motion.ts`, `keyboard-scene.tsx`):**
   - `developerCardArtwork` fills the keyboard underside proportions (`(outerX - 0.14) * 2` × `(outerZ - 0.14) * 2`) mounted at `position: [0, -0.004, 0]`, `rotation: [Math.PI / 2, 0, 0]`.
   - `contact` pose rotates to `{ x: Math.PI, y: Math.PI / 6, z: 0 }`.
   - Clicking/tapping `scene.developerCardNodeId` triggers `StudentCardModal`.

3. **Bilingual Modal (`src/components/keyboard/student-card-modal.tsx`):**
   - Uses `useTranslations("StudentCard")` from `messages/{id,en}.json`.
   - Shows 6-digit PIN form with remaining attempts / 60s lockout countdown, then renders Student ID / Competition Registration fields with 1-click Copy and Copy All.
