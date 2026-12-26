# ARCHITECTURE.md

Architectural overview of **website-hima-if-ubsi-sukabumi-fe** (Official Website of HIMA-IF UBSI PSDKU Sukabumi).

---

## 1. Architectural Pattern

This project uses a **Thin App Router + Feature-Modular Frontend** architecture on **Next.js 16 (App Router)** and **React 19**:

1. **`src/app/` (Routing & Metadata Layer)**
   - Owns URL routing, route groups, layouts, `metadata` / `generateMetadata`, `sitemap.ts`, and `robots.ts`.
   - Each `page.tsx` stays thin and delegates rendering to `src/modules/<module>/pages/*.page.tsx`.
2. **`src/modules/<module>/` (Feature Domain Layer)**
   - Self-contained feature domains (`pages/`, `pages/section/`, `components/`, `services/api/`, optional `hooks/` & `utils/`).
   - Modules should not reach into other modules' internals; shared primitives belong in `src/core/` or `src/components/`.
3. **`src/core/` (Cross-Module Infrastructure)**
   - Shared Axios hooks (`use-axios.ts`, `use-auth-axios.ts`), SSO auth (`auth.service.ts`, `use-auth-store.ts`, `use-sso-logout.ts`), base API request builders (`base.service.ts`), shared modal/UI primitives, and common types.
4. **`src/lib/` (Framework & Utility Layer)**
   - Pure utilities (`utils.ts`), React Query client (`queryClient.ts`), and subdomain host parsing (`subdomain.ts`).

---

## 2. Route Groups & Subdomain Mapping

A single Next.js deployment serves both the main portal and 4 public subdomains via `src/proxy.ts`.

| Public Host / Path | App Router Group & Folder | Feature Module | Auth Required |
| :--- | :--- | :--- | :--- |
| `<domain>/`, `/about`, `/activity`, `/department`, `/project` | `src/app/(portal)/` | `src/modules/portal` | No |
| `<domain>/p/[identifier]` | `src/app/(talents)/p/` | `src/modules/talents` | No |
| `<domain>/certificates/[code]` (+ `/verify`) | `src/app/(certificate)/certificates/` | `src/modules/certificates` | No |
| `<domain>/f/[shortlink]` | `src/app/(forms)/f/` | Uses `portal/services/api/form.service.ts` | No |
| `news.<domain>/*` | `src/app/(news)/news-hub/` | `src/modules/news` | No |
| `announcement.<domain>/*` | `src/app/(announcements)/announcements/` | `src/modules/announcements` | No |
| `suaramu.<domain>/*` | `src/app/(elections)/elections/` | `src/modules/elections` | Yes (SSO `elections`) |
| `ngl.<domain>/*` | `src/app/(ngl)/ngl/` | `src/modules/ngl` | Partial (SSO `ngl` for `/inbox`, `/admin`) |

---

## 3. Multi-Subdomain Proxy Flow (`src/proxy.ts`)

Subdomain routing is handled centrally in `src/proxy.ts` using `SUBDOMAIN_ROUTES` and `parseHost()` from `src/lib/subdomain.ts`:

```text
1. Internal folder accessed on main host:
   https://himaifubsismi.or.id/news-hub/artikel-a
   ──(307 Redirect)──▶ https://news.himaifubsismi.or.id/artikel-a

2. Subdomain request arrives:
   https://news.himaifubsismi.or.id/artikel-a
   ──(Internal Rewrite)──▶ /news-hub/artikel-a
```

- **Ignored paths**: `/_next/*`, `/api/*`, and static files matching `/\.[^/]+$/` bypass proxy rewrites.
- **Local development**: `parseHost()` treats `localhost`, `*.localhost`, and `127.0.0.1` as local hosts, so `news.localhost:3000`, `suaramu.localhost:3000`, `ngl.localhost:3000`, and `announcement.localhost:3000` work out of the box without editing production URLs.
- **Link generation**: Cross-subdomain links must use `getNewsUrl()`, `getSuaramuUrl()`, `getNglUrl()`, `getAnnouncementUrl()`, or `getSubdomainUrl()` from `src/lib/utils.ts`.

---

## 4. Feature Modules Overview

- **`portal`**: Organization landing page, about/cabinet history (`bph`, `kabinet`), departments, activities/events, projects, and shortlink form lookup.
- **`news`**: News hub listing, category filtering, article detail, and `/s/[shortlink]` shortlink resolver.
- **`announcements`**: Announcement listing, detail page, countdown & SNBP-style result reveal experience, and `/s/[shortlink]` shortlink resolver.
- **`elections`** (`suaramu.`): Candidate showcase, election listing/detail, vote confirmation flow, live/final results, and SSO callback (`/auth/callback`).
- **`ngl`** (`ngl.`): Public anonymous message submission (`/ngl/[nim]`), authenticated user inbox (`/inbox`), admin moderation (`/admin`), shareable image generation (`utils/ngl-share-image.ts`), and SSO callback (`/auth/callback`).
- **`talents`**: Public member/talent portfolio (`/p/[identifier]`) showing profile hero, achievements, certificates, committees, and projects.
- **`certificates`**: Certificate preview and verification (`/certificates/[code]` and `/verify`).

---

## 5. Data Fetching & State Management

### Server-Side Fetching
- Used in `generateMetadata`, `sitemap.ts`, and server routes (e.g., shortlink redirects).
- Uses native `fetch` against `process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL` with Next.js `next: { revalidate }` caching.
- `next.config.ts` sets `htmlLimitedBots: /.*/` and `src/app/template.tsx` remains a Server Component so crawlers and social link previews always receive full SSR metadata.

### Client-Side Fetching
- Managed via `@tanstack/react-query` configured in `src/lib/queryClient.ts` and provided in `src/components/providers.tsx`.
- Global defaults:
  - `refetchOnMount: false`
  - `refetchOnWindowFocus: false`
  - `refetchOnReconnect: false`
  - `retry: false`
  - `refetchInterval: 60_000` (1 minute)
- API endpoints are defined in `src/modules/<module>/services/api/*.service.ts` using composable helpers from `src/core/services/base.service.ts` (`simpleRequest`, `simpleParamsRequest`, `simpleBodyRequest`, `simpleParamsBodyRequest`, `withEndpoint`, `withParamsEndpoint`).
- Public endpoints use `useAxios()` (`src/core/hooks/use-axios.ts`); authenticated endpoints use `useAuthAxios()` (`src/core/hooks/use-auth-axios.ts`).

### Client State
- **Auth State**: Zustand store (`src/core/stores/use-auth-store.ts`) persisted to `localStorage` under key `himaif-auth`.
  - Tracks `token`, `user`, `expiresAt`, `audience`, and `hasHydrated`.
  - Components should use `useIsAuthenticated()` to avoid hydration mismatches and automatically clear expired tokens.
- **Forms**: `react-hook-form` + `zod` (v4).

---

## 6. SSO Authentication Flow (`elections` & `ngl`)

Both `suaramu.` (`elections`) and `ngl.` share a Console-backed SSO flow (API spec in `.docs/frontend-api-elections-ngl-sso.md`):

```text
1. User clicks Login
   └─▶ Redirect to getSsoLoginUrl(audience) → <BACKEND_BASE>/sso/<audience>

2. Console authenticates user and redirects back with one-time code
   └─▶ /auth/callback?code=...

3. Callback page exchanges code via authService.ssoExchange()
   └─▶ POST /api/auth/sso/exchange { code, audience }
   └─▶ Stores { token, user, expiresAt, audience } in useAuthStore

4. Authenticated requests use useAuthAxios()
   └─▶ Attaches `Authorization: Bearer <token>`
   └─▶ Auto-clears auth state on token expiry or HTTP 401

5. Logout via useSsoLogout(audience)
   └─▶ POST /api/auth/logout (best-effort) → clearAuth() → redirect to getSsoLogoutUrl()
```

---

## 7. SEO, Styling & Theme Architecture

- **Host-Aware SEO**: `src/app/sitemap.ts` and `src/app/robots.ts` read the incoming `Host` header via `next/headers` + `parseHost()` to serve tailored sitemaps and crawl rules per subdomain (`news`, `announcement`, `suaramu`, `ngl`, and main portal).
- **Design Tokens**: Defined in `src/app/globals.css` with Tailwind CSS v4 `@theme` (`--font-poppins`, `--font-archivo`, `--color-primary`, `--color-secondary`, `--color-tertiary`, `--color-black`, `--color-smoky`) and `@tailwindcss/typography`.
- **Dark Mode**: Class-based (`.dark` on `<html>`), initialized before hydration via an inline script in `src/app/layout.tsx` reading `localStorage['himaif-theme']` (`light` | `dark` | `system`) to prevent FOUC.
- **Media URLs**: Resolved via `resolveImageUrl()` / `getStorageUrl()` in `src/lib/utils.ts`.
