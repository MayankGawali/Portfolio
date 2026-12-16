# Developer Portfolio — Full-Stack Studio & Interactive Experience

A production-grade, database-driven developer portfolio built with **Next.js 16 App Router**, **React 19**, **TypeScript (strict)**, **Tailwind CSS v4**, **Motion for React**, **React Bits**, **Three.js / React Three Fiber**, **Prisma ORM 7**, and **PostgreSQL**.

---

## Architecture Overview

- **Multi-Page Public Experience (`/`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/education`, `/resume`, `/contact`)**
  - Server-first rendering with Next.js 16 `'use cache'` (`cacheTag('portfolio-content')`) and immediate on-demand revalidation via `revalidatePortfolio()`.
  - Editorial dark-ink & warm-ivory visual system (`Obsidian Editorial Studio`) with `Syne`, `Plus Jakarta Sans`, and `JetBrains Mono` loaded via `next/font/google`.
  - **Next-Generation Contextual Cursor (`ContextualCursor`)**: Zero-re-render `requestAnimationFrame` spring pointer with contextual pills (`VIEW PROJECT`, `EXPLORE`, `INSPECT`, `PLAY`), magnetic attraction, pointer spotlight glow, coarse-pointer/touch & `prefers-reduced-motion` safety, and user toggle.
  - **React Bits & Motion** (`src/components/react-bits/`): `BlurText`, `DecryptedText`, `SpotlightCard`, `Magnet`, `TiltSurface`, and `ScrollVelocity` unified on `motion/react`.
  - **Selective 3D (`HarmonicAstrolabeCanvas`)**: Dynamically imported React Three Fiber orbital centerpiece with `IntersectionObserver` pause, DPR cap, reduced-motion awareness, and a 2D SVG vector fallback for mobile/low-power devices.
  - **Grounded AI & Discovery Suite**:
    - **NOVA — Engineering Intelligence (`/api/ai/concierge`)**: Floating AI portfolio concierge + global `Ctrl/Cmd+K` Smart Search grounded strictly in published database content with prompt-injection defenses and IP rate limiting.
    - **Intelligent Project Explorer (`/api/ai/explore`) & Role Lens (`RoleLensBar`)**: Natural-language project discovery and non-destructive role-based viewing perspectives.
    - **Project Architecture Explorer (`/projects/[slug]`) & Engineering Sandbox (`/skills`)**: Interactive system node diagrams, JSON validator, and HTTP pipeline visualizer.
    - **AI Contact Composer (`/api/ai/contact-assist`)**: Interactive inquiry drafting assistant prior to explicit user submission.
    - Supports `AI_PROVIDER` (`openai`, `gemini`, `anthropic`, or deterministic `retrieval` fallback when no LLM API key is configured).
  - **Authentic External Integrations**:
    - **GitHub Intelligence (`/api/github`)**: Server-side GitHub REST + optional authenticated GraphQL (`GITHUB_TOKEN`) for pinned repos and real contribution calendars; never fabricates data when unconfigured.
    - **Contact Console (`/api/contact`)**: Zod validation, honeypot spam guard, IP rate limiting, PostgreSQL CRM persistence, and **Resend** transactional forwarding with honest delivery reporting.
    - **Resume Studio (`/api/resume/download`)**: Serves the active published PDF document with attachment headers (returns `404` when no resume is published).
- **Next-Generation Admin Control Center (`/admin`, `/admin/login`, `/admin/setup`)**
  - Protected by `src/proxy.ts`, server-side `requireAdminPage()` / `requireAdminApi()`, `scrypt` password hashing, HTTP-only signed `AdminSession` cookies, same-origin CSRF checks, login rate limiting, and `AdminAuditLog` recording.
  - Global `Ctrl/Cmd+K` Command Palette, Executive Dashboard (AI quota, storage bytes, 30-day first-party `PortfolioEvent` analytics), AI Copilot & Content Quality Auditor (`/api/admin/audit-quality`), Media Asset Library (`/api/admin/media`), GitHub Studio cache sync, Project Revision History & rollback (`/api/admin/projects/[id]/revisions`), and Contact CRM Inbox.

---

## Important Files & Directories

| Path | Purpose |
| --- | --- |
| `src/app/(public)/` | Multi-page public routes (`/`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/education`, `/resume`, `/contact`) |
| `src/app/admin/` | Protected Admin Studio (`page.tsx`, `login/page.tsx`, `setup/page.tsx`) |
| `src/app/api/ai/` | Grounded AI endpoints (`concierge`, `explore`, `contact-assist`) |
| `src/app/api/admin/` | Authenticated CRUD, AI Copilot, Quality Auditor, Media Library, GitHub sync, Revisions, and Overview endpoints |
| `src/app/api/contact/route.ts` | Rate-limited contact form persistence + Resend notification |
| `src/app/api/events/route.ts` | First-party privacy-conscious analytics ingestion |
| `src/app/api/github/route.ts` | Server-side GitHub profile, repo, and contribution integration |
| `src/app/api/resume/download/route.ts` | Streams active published PDF resume |
| `src/app/api/media/[filename]/route.ts` | Serves locally uploaded media assets safely |
| `src/components/ai/` | NOVA Concierge + Smart Search (`Ctrl/Cmd+K`), Role Lens Bar, Project Explorer Bar |
| `src/components/cursor/` | Contextual pointer system (`ContextualCursor`) |
| `src/components/portfolio/` | Public sections, Navbar, 3D Astrolabe, Architecture Explorer, Engineering Sandbox, Footer |
| `src/components/react-bits/` | Official React Bits (`TS-TW`) animated components & `TiltSurface` |
| `src/components/admin/` | Modular Admin Control Center panels (`AdminStudio`, `AdminControlPanels`, etc.) |
| `src/lib/` | Prisma singleton, AI provider/retrieval/auditor layer, auth/sessions, scrypt/rate-limit/magic-byte security, GitHub, Resend, storage |
| `src/proxy.ts` | Next.js 16 request proxy enforcing `/admin` cookie gate & `no-store` headers |
| `prisma/schema.prisma` | PostgreSQL schema (19 models) & migrations |
| `prisma/seed.ts` | Editable baseline placeholders & 10 technical skill domains |
| `prisma/setup-admin.ts` | Secure CLI administrator setup (`npm run admin:setup`) |

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set values:

```bash
cp .env.example .env
```

Required for local startup:
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Random 32+ byte secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `NEXT_PUBLIC_SITE_URL` — e.g. `http://localhost:3000`

Optional external integrations:
- `GITHUB_USERNAME` & `GITHUB_TOKEN` (for higher rate limits + GraphQL contribution graph)
- `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` (for automated contact email forwarding)
- `AI_PROVIDER` (`auto`, `openai`, `gemini`, `anthropic`, or `retrieval`) plus provider credentials (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`). When no external LLM key is present, AI endpoints operate transparently in deterministic **Grounded Retrieval** mode against published database content.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` (for cloud object storage; falls back to `./storage/uploads` in local development)
- `ADMIN_SETUP_TOKEN` (optional token gating the first-time `/admin/setup` web screen)

### 3. Database Setup & Migrations

If you do not have a local PostgreSQL server installed, Prisma 7 includes an embedded local Postgres server:

```bash
npx prisma dev -n portfolio-db -P 51214
```

Then apply migrations and seed the baseline structure:

```bash
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

### 4. Administrator Setup (No Hardcoded Passwords)

Choose **either**:
- **CLI setup**:
  ```bash
  npm run admin:setup
  ```
- **First-run Web Setup**: Start the app and visit `/admin`. When zero administrator accounts exist in the database, it redirects to `/admin/setup` for one-time initialization (permanently disabled once an admin exists).

### 5. Run the App

```bash
npm run dev
# or production mode:
npm run build
npm run start
```

---

## Verification Commands

See [`docs/TESTING.md`](./docs/TESTING.md) for full details.

```bash
npm run typecheck
npm run lint
npm run test:unit
npm run test:api   # requires running server on http://localhost:3000
npm run test:e2e   # requires running server on http://localhost:3000
```

---

## Production Deployment (Vercel + PostgreSQL + Supabase Storage)

1. **Provision PostgreSQL** (Supabase PostgreSQL, Neon, or Prisma Postgres) and obtain `DATABASE_URL` and `DIRECT_URL`.
2. **Create a Supabase Storage Bucket** (e.g. `portfolio-assets`, public read for uploaded images/resumes) and configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` (note: serverless environments like Vercel have read-only filesystems, so configure Supabase Storage for production uploads).
3. **Configure Environment Variables** in Vercel Project Settings (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_SETUP_TOKEN`, `GITHUB_USERNAME`, `GITHUB_TOKEN`, `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`, Supabase vars).
4. **Run Database Migrations** against production:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
5. **Deploy** via `vercel --prod` or Git integration (`next build` runs `prisma generate` or prebuild if configured; ensure `npx prisma generate` runs during install/build via `postinstall` or build command `npx prisma generate && next build`).
6. **Initialize Admin Account** either via `npm run admin:setup` against the production `DATABASE_URL` or by visiting `https://your-domain.com/admin/setup` with your `ADMIN_SETUP_TOKEN`.
