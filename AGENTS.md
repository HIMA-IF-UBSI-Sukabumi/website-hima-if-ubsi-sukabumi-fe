# AGENTS.md

Guidelines and rules for AI coding agents working on **website-hima-if-ubsi-sukabumi-fe** (Official Website of HIMA-IF UBSI PSDKU Sukabumi).

For deeper technical references, read:
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Modular architecture, routing, subdomain proxy, data fetching, and SSO auth flow.
- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) — Docker build, environment variables, DNS/reverse-proxy requirements, and deployment workflow.
- `.docs/` — Backend API contracts and feature specifications (check before building or modifying API integrations).
- `.agents/skills/` — Installed coding & UI/UX skills.

---

## 1. Tech Stack

- **Framework**: Next.js 16 (App Router, `reactCompiler: true`, `output: "standalone"`, `htmlLimitedBots: /.*/`)
- **Language**: TypeScript (`strict: true`, path alias `@/*` → `./src/*`)
- **UI & Styling**: React 19, Tailwind CSS v4 (`@tailwindcss/postcss`, `@tailwindcss/typography`), `clsx` + `tailwind-merge` (`cn()`), `react-icons`, `nextjs-toploader`, `gsap` / `@gsap/react`, `canvas-confetti`
- **Data Fetching & State**: `@tanstack/react-query`, `axios`, `zustand` (persisted auth store), `react-hook-form`, `zod` (v4)
- **Linting**: ESLint 9 (`eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`)

---

## 2. Project Structure

```text
├── .docs/                      # Backend API specs & UI references (announcements, elections/ngl/sso, kabinet, projects, talents)
├── .agents/skills/             # Installed agent skills
├── ops/                        # Deployment config (Dockerfile)
├── public/assets/              # Static assets & logos (.webp)
├── ARCHITECTURE.md             # System & frontend architecture reference
├── INFRASTRUCTURE.md           # Build, Docker, env vars, and deployment reference
└── src/
    ├── app/                    # Next.js App Router (thin route & metadata layer)
    │   ├── (portal)/           # Main portal (/, /about, /activity, /department, /project)
    │   ├── (news)/news-hub/    # News (`news.` subdomain)
    │   ├── (announcements)/announcements/  # Announcements (`announcement.` subdomain)
    │   ├── (elections)/elections/          # Elections / E-Voting (`suaramu.` subdomain)
    │   ├── (ngl)/ngl/          # Anonymous Q&A / NGL (`ngl.` subdomain)
    │   ├── (talents)/p/        # Public talent profiles (/p/[identifier])
    │   ├── (certificate)/certificates/     # Certificate preview & verification (/certificates/[code])
    │   ├── (forms)/f/          # Shortlink form redirects (/f/[shortlink])
    │   ├── globals.css         # Tailwind v4 @theme tokens & dark mode variant
    │   ├── layout.tsx          # Root layout, FOUC-free theme script, Providers, NextTopLoader
    │   ├── template.tsx        # Minimal server template (do NOT add 'use client')
    │   ├── not-found.tsx
    │   ├── robots.ts           # Host/subdomain-aware robots.txt
    │   └── sitemap.ts          # Host/subdomain-aware sitemap.xml
    ├── modules/                # Feature modules (announcements, certificates, elections, news, ngl, portal, talents)
    │   └── <module>/
    │       ├── components/     # Module-specific UI components (PascalCase.tsx)
    │       ├── hooks/          # Optional module-specific hooks (use-*.ts)
    │       ├── pages/          # Page components (*.page.tsx) & sections (pages/section/<page>/*.tsx)
    │       ├── services/api/   # Axios services & TypeScript interfaces (*.service.ts)
    │       └── utils/          # Optional module-specific utilities
    ├── core/                   # Shared cross-module infrastructure
    │   ├── components/         # Shared UI primitives (e.g., modal/base.modal.tsx)
    │   ├── hooks/              # use-axios.ts, use-auth-axios.ts, use-sso-logout.ts, use-debounce.ts, use-lock-body-scroll.ts, use-modal.ts
    │   ├── services/           # base.service.ts (request builders & pagination), auth.service.ts (SSO)
    │   ├── stores/             # Zustand stores (use-auth-store.ts)
    │   └── types/              # Shared domain types (social-media.ts)
    ├── components/             # App-level components (providers.tsx, theme-toggle.tsx, social-media-icons.tsx)
    ├── constants/              # Static fallback/domain data (bph.ts, department.ts)
    ├── lib/                    # Utilities (utils.ts, queryClient.ts, subdomain.ts)
    └── proxy.ts                # Multi-subdomain rewrite & redirect proxy
```

---

## 3. Hard Rules & Conventions

### App Router vs. Modules
- Keep `src/app/**/page.tsx` **thin**: only export `metadata` / `generateMetadata` (or server redirects) and render a `Module*Page` component from `src/modules/<module>/pages/`.
- Never add `'use client'` to `src/app/template.tsx` or `src/app/layout.tsx`—doing so breaks SSR metadata generation.
- Keep feature UI, hooks, utils, and API services inside `src/modules/<module>/`. Promote to `src/core/` only when shared across 2+ modules.

### File & Symbol Naming
- **Module pages**: `kebab-case.page.tsx` (e.g., `landing.page.tsx`, `election-detail.page.tsx`), exporting `Module<Domain><Name>Page`.
- **Page sections**: `src/modules/<module>/pages/section/<page>/<section>.<page>.tsx` (e.g., `hero.landing.tsx`, `bph.about.tsx`).
- **Components**: `PascalCase.tsx` (e.g., `CardEvent.tsx`, `AnnouncementNavbar.tsx`).
- **Services**: `kebab-case.service.ts` (e.g., `announcement.service.ts`), exporting `<domain>Service` and typed request/response interfaces.
- **Hooks**: `use-kebab-case.ts` (e.g., `use-auth-axios.ts`).

### API, Data Fetching & Auth
- **Public client requests**: Use `useAxios()` from `@/core/hooks/use-axios` with `@tanstack/react-query` (`useQuery` / `useMutation`).
- **Authenticated client requests (SSO)**: Use `useAuthAxios()` from `@/core/hooks/use-auth-axios` (injects `Bearer` token, clears auth on expiry or `401`). Check auth state via `useIsAuthenticated()` or `useAuthStore` from `@/core/stores/use-auth-store`, and handle logout via `useSsoLogout(audience)` from `@/core/hooks/use-sso-logout`.
- **Service definitions**: Build endpoints in `src/modules/<module>/services/api/*.service.ts` using helpers from `@/core/services/base.service` (`simpleRequest`, `simpleParamsRequest`, `simpleBodyRequest`, `simpleParamsBodyRequest`, `withEndpoint`, `withParamsEndpoint`).
- **Query defaults**: `src/lib/queryClient.ts` sets `refetchOnMount: false`, `refetchOnWindowFocus: false`, `refetchOnReconnect: false`, `retry: false`, and `refetchInterval: 60000`. Override per query when real-time or one-shot behavior is needed.
- **Server-side fetching** (`generateMetadata`, `sitemap.ts`, server pages): Use native `fetch` with `process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL` and Next.js `next: { revalidate }` options.
- **Storage & Image URLs**: Always resolve backend image paths with `resolveImageUrl()` or `getStorageUrl()` from `@/lib/utils`. Never concatenate env vars manually.

### Subdomain Routing (`src/proxy.ts` & `src/lib/subdomain.ts`)
- `SUBDOMAIN_ROUTES` maps public subdomains to internal App Router folders:
  - `news` → `news-hub`
  - `suaramu` → `elections`
  - `ngl` → `ngl`
  - `announcement` → `announcements`
- Always use `getNewsUrl()`, `getSuaramuUrl()`, `getNglUrl()`, `getAnnouncementUrl()`, or `getSubdomainUrl()` from `@/lib/utils` when linking across subdomains. Never hardcode internal folder prefixes (`/news-hub`, `/elections`, `/announcements`) or production hostnames.
- When adding a new subdomain, update `SUBDOMAIN_ROUTES` in `src/lib/subdomain.ts`, URL helpers in `src/lib/utils.ts`, and host rules in `src/app/robots.ts` & `src/app/sitemap.ts`.

### Styling, Theme & Localization
- Use Tailwind CSS v4 `@theme` tokens defined in `src/app/globals.css` (`--font-poppins`, `--font-archivo`, `--color-primary`, `--color-secondary`, `--color-tertiary`, `--color-black`, `--color-smoky`) over arbitrary hex values.
- Use `cn()` from `@/lib/utils` for conditional class merging.
- Dark mode uses class-based toggling (`.dark` on `<html>`, persisted in `localStorage` key `'himaif-theme'`). All new UI must support both light and dark modes.
- User-facing copy, metadata, and date formatting (`id-ID` locale, `Asia/Jakarta` timezone via `formatTimestamp`, `formatTimestampWithTime`, `formatDate` in `@/lib/utils`) must be in **Indonesian**.

### Environment Variables & Security
- Refer to `.env.example`: `NEXT_PUBLIC_CONSOLE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STORAGE_URL`, `NEXT_PUBLIC_SITE_URL`, and server-only `API_URL`, `STORAGE_URL`.
- Never commit `.env.local` or hardcode secrets or environment-specific URLs.
- Remember that `ops/Dockerfile` runs `npm ci` against `package-lock.json`—keep `package-lock.json` updated whenever modifying `package.json`.

---

## 4. Verification & Workflow

- **TypeScript**: Keep `strict: true` clean; avoid `any`.
- **React Compiler**: `reactCompiler: true` is enabled—follow Rules of React (pure renders, no mutating props/state).
- **Required checks before finishing**:
  - Run `npm run lint` (or `bun run lint`) after code changes.
  - Run `npm run build` (or `bun run build`) whenever modifying routes, `next.config.ts`, `src/proxy.ts`, `src/lib/subdomain.ts`, or shared types.
- **API alignment**: Check `.docs/` before implementing or changing backend integrations.
