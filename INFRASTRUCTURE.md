# INFRASTRUCTURE.md

Build, containerization, environment configuration, routing, and deployment guide for **website-hima-if-ubsi-sukabumi-fe**.

---

## 1. Runtime & Build Configuration

- **Node.js Runtime**: Node 20 (`node:20-alpine` in Docker).
- **Next.js Output Mode**: `output: "standalone"` (`next.config.ts`) — produces a minimal self-contained server bundle at `.next/standalone/server.js`.
- **Compiler**: `reactCompiler: true` (`babel-plugin-react-compiler`).
- **Bot Rendering**: `htmlLimitedBots: /.*/` ensures blocking metadata generation for crawlers and link-preview bots.
- **Package Managers & Lockfiles**:
  - `ops/Dockerfile` uses **`npm ci`** with `package-lock.json`.
  - `bun.lock` is also present for local development with Bun.
  - **Rule**: Whenever dependencies change in `package.json`, ensure `package-lock.json` is updated so Docker builds (`npm ci`) do not fail.

---

## 2. Docker Deployment (`ops/Dockerfile`)

The production image uses a 4-stage multi-stage build:

| Stage | Base | Responsibility |
| :--- | :--- | :--- |
| `base` | `node:20-alpine` | Sets `WORKDIR /app` |
| `deps` | `base` | Copies `package.json` & `package-lock.json`, runs `npm ci` |
| `builder` | `base` | Copies `node_modules` & source, injects `NEXT_PUBLIC_*` build args, runs `npm run build` |
| `runner` | `node:20-alpine` | Copies `public/`, `.next/standalone/`, and `.next/static/`; runs `node server.js` on `0.0.0.0:3000` |

### Build & Run Example

```bash
docker build -f ops/Dockerfile \
  --build-arg NEXT_PUBLIC_SITE_URL="https://himaifubsismi.or.id" \
  --build-arg NEXT_PUBLIC_API_URL="https://console.himaifubsismi.or.id/api" \
  --build-arg NEXT_PUBLIC_STORAGE_URL="https://console.himaifubsismi.or.id/storage" \
  -t himaif-fe:latest .

docker run -p 3000:3000 \
  -e API_URL="https://console.himaifubsismi.or.id/api" \
  -e STORAGE_URL="https://console.himaifubsismi.or.id/storage" \
  himaif-fe:latest
```

### `.dockerignore` Notes
- `.env.local`, `.env.*` (except `.env.example`), `.next`, `node_modules`, `.git`, and `*.md` are excluded from the Docker build context. Never bake secrets or `.env.local` into the image.

---

## 3. Environment Variables

Reference: `.env.example`.

| Variable | Scope | Required At | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Client & Server | **Build time** + Runtime | Base canonical URL (e.g. `https://himaifubsismi.or.id` or `http://localhost:3000`). Used by `src/proxy.ts`, `metadataBase`, `sitemap.ts`, `robots.ts`, and `getSubdomainUrl()`. |
| `NEXT_PUBLIC_CONSOLE_URL` | Client & Server | **Build time** | Base URL of the backend/console app (used by `getConsoleUrl()` and to derive API/storage URLs in `.env.example`). |
| `NEXT_PUBLIC_API_URL` | Client & Server | **Build time** | Public backend API base URL (e.g. `${NEXT_PUBLIC_CONSOLE_URL}/api`). Also used by `getBackendBaseUrl()` for SSO login/logout redirects. |
| `NEXT_PUBLIC_STORAGE_URL` | Client & Server | **Build time** | Public storage base URL for `resolveImageUrl()` / `getStorageUrl()`. |
| `API_URL` | Server-only | **Runtime** | Optional internal/server-side API URL for `generateMetadata` & SSR fetches (falls back to `NEXT_PUBLIC_API_URL`). |
| `STORAGE_URL` | Server-only | **Runtime** | Optional server-side storage URL (falls back to `NEXT_PUBLIC_STORAGE_URL`). |

> **Important Note on `ops/Dockerfile`:** `NEXT_PUBLIC_*` variables are inlined into the client bundle at `next build` time. Currently `ops/Dockerfile` declares `ARG`/`ENV` for `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, and `NEXT_PUBLIC_STORAGE_URL`. If you rely on `NEXT_PUBLIC_CONSOLE_URL` in Docker builds (rather than falling back to `getBackendBaseUrl()`), add `ARG NEXT_PUBLIC_CONSOLE_URL` and `ENV NEXT_PUBLIC_CONSOLE_URL=$NEXT_PUBLIC_CONSOLE_URL` to the `builder` stage in `ops/Dockerfile`.

---

## 4. DNS, Subdomains & Reverse Proxy

Because `src/proxy.ts`, `src/app/sitemap.ts`, and `src/app/robots.ts` branch on the incoming `Host` header, production infrastructure must route all of the following hosts to the **same** Next.js container (`:3000`):

- `<domain>` (Main Portal, `/p/*`, `/certificates/*`, `/f/*`)
- `news.<domain>` (News Hub)
- `announcement.<domain>` (Announcements)
- `suaramu.<domain>` (Elections / E-Voting)
- `ngl.<domain>` (NGL / Anonymous Q&A)

### Reverse Proxy Requirements (Nginx / Caddy / Cloudflare / Traefik)
- **Preserve the `Host` header** (`proxy_set_header Host $host;`) when forwarding to `server.js:3000`. Without the original `Host` header, subdomain detection in `parseHost()` will fail.
- **TLS / HTTPS**: Terminate TLS at the reverse proxy or edge (Cloudflare) for the apex domain and all subdomains (wildcard cert `*.himaifubsismi.or.id` or per-subdomain certs).
- **CORS & SSO**: The backend/Console service must allow CORS and SSO callback redirects for `suaramu.<domain>` and `ngl.<domain>`.

---

## 5. Image Optimization (`next.config.ts`)

`next/image` `remotePatterns` currently allows:
- `http://localhost:8080/storage/**` (local backend storage)
- `https://**` (production HTTPS hosts)

When hardening production, restrict the `https://**` wildcard to your specific storage/CDN hostnames.

---

## 6. Local Development Setup

1. Copy `.env.example` to `.env.local` and configure local values:
   ```env
   NEXT_PUBLIC_CONSOLE_URL=http://localhost:8080
   NEXT_PUBLIC_API_URL=http://localhost:8080/api
   NEXT_PUBLIC_STORAGE_URL=http://localhost:8080/storage
   API_URL=http://localhost:8080/api
   STORAGE_URL=http://localhost:8080/storage
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
2. Install dependencies and start the dev server:
   ```bash
   npm install   # or: bun install
   npm run dev   # or: bun run dev
   ```
3. Access portals locally (modern browsers resolve `*.localhost` to `127.0.0.1` automatically):
   - Main Portal: `http://localhost:3000`
   - News: `http://news.localhost:3000`
   - Announcements: `http://announcement.localhost:3000`
   - Elections: `http://suaramu.localhost:3000`
   - NGL: `http://ngl.localhost:3000`

---

## 7. Pre-Release & Verification Checklist

Run before merging or building a production container:

1. `npm run lint` — ESLint 9 (`core-web-vitals` + TypeScript rules).
2. `npm run build` — Verifies TypeScript (`strict: true`), React Compiler, App Router routes, and `standalone` output.
3. Verify `package-lock.json` is in sync with `package.json` if dependencies were changed.
4. Verify all required `NEXT_PUBLIC_*` build args are passed in your CI/CD or Docker build pipeline.
