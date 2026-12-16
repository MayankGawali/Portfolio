# Testing & Verification Guide

## 1. Static Checks
- **TypeScript Strict Check**: `npm run typecheck` (`tsc --noEmit`)
- **ESLint**: `npm run lint` (`eslint`)
- **Production Build**: `npm run build` (`next build`)

## 2. Unit & Security Tests (`npm run test:unit`)
Runs `src/lib/__tests__/security.test.ts` via `tsx --test`:
- `scrypt` password hashing & constant-time verification
- Sliding-window rate limiting
- URL scheme sanitization (blocking `javascript:`, `data:`, protocol-relative URLs)
- Binary magic-byte inspection for PNG/PDF uploads (rejecting spoofed MIME/extension payloads)
- Zod schema validation for contact inquiries and project inputs

## 3. Live API & Security Integration Suite (`npm run test:api`)
Runs `scripts/verify-api.ts` against a live server (`http://localhost:3000`):
- Database health check (`GET /api/health`)
- GitHub server adapter (`GET /api/github`)
- Unpublished resume behavior (`GET /api/resume/download` -> `404`)
- Unauthenticated admin endpoint protection (`401`)
- Contact validation, honeypot spam block, PostgreSQL persistence, and honest email-delivery status
- One-time `/api/admin/setup` creation + permanent `403` lock afterward
- Admin login failure/success + session cookie issuance
- Spoofed PNG upload rejection vs valid PNG/PDF upload & `/api/media/[filename]` + `/api/resume/download`
- Project CRUD + dynamic `/projects/[slug]` SSR check + clean teardown

## 4. Playwright End-to-End & Responsive Suite (`npm run test:e2e`)
Runs `scripts/verify-e2e.ts` in headless Chromium against `http://localhost:3000`:
- Multi-viewport layout & zero-overflow checks (`1920×1080`, `1440×900`, `1024×768`, `768×1024`, `390×844`, `360×800`)
- Mobile navigation drawer open/Escape-close interaction
- Technical Expertise domain filter tabs & Development Philosophy 10-stage stepper
- Reduced-motion media emulation (`prefers-reduced-motion: reduce`)
- Contact form UI submission & feedback verification
- Admin onboarding UI (`/admin/setup`), Studio Dashboard navigation, Project creation & cache revalidation on `/`
- SEO endpoints (`/robots.txt`, `/sitemap.xml`, `/opengraph-image`)
- Zero console errors and zero uncaught page errors
