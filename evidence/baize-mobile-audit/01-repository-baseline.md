# 01 — Repository Baseline

## Git & Source Control State

| Item | Value |
| --- | --- |
| Repository URL | `https://github.com/roshithrg147/baize-snooker-live` |
| Source branch | `main` (synced with `origin/main`) |
| Initial commit SHA | `8d31ab7b6005e26a1e3733da30807a61f6e80262` |
| Evidence branch | `evidence/baize-mobile-audit-20261227` (branched from `origin/main`) |
| Working tree before audit | Clean (`nothing to commit, working tree clean`) |
| `.env` present | No (only `.env.example` tracked) |
| Existing test files | None |

## Runtime Dependencies (`package.json`)

| Package | Version | Purpose |
| --- | --- | --- |
| `react` | `^19.3.1` | UI rendering |
| `react-dom` | `^19.3.1` | DOM binding |
| `@tanstack/react-query` | `^5.108.11` | Server-state caching & polling |
| `lucide-react` | `^1.96.0` | UI icons |
| `express` | `^5.3.0` | Backend API proxy & static server |
| `cors` | `^2.8.6` | CORS middleware |
| `dotenv` | `^18.0.10` | `.env` loading |

## Dev Dependencies

`typescript ^7.1.2`, `vite ^8.4.6`, `@vitejs/plugin-react ^6.4.0`, `oxlint ^1.99.0`, `tsx ^4.23.16`, `concurrently ^10.1.0`, `@types/node ^26.6.12`, `@types/react ^19.3.4`, `@types/react-dom ^19.3.0`, `@types/express ^5.0.6`, `@types/cors ^2.8.19`.

## Available npm Scripts

- `dev` — runs `tsx watch server/index.ts` and `vite` via `concurrently`
- `dev:server` — runs backend watcher only
- `dev:client` — runs Vite dev server only
- `build` — runs `build:client` (`tsc -b && vite build`) + `build:server` (`tsc -p tsconfig.server.json`)
- `start` — runs `node dist-server/index.js`
- `typecheck` — runs `tsc -b --noEmit && tsc -p tsconfig.server.json --noEmit`
- `lint` — runs `oxlint`
- **`test` — MISSING** (no automated test framework or test files)

## Required Environment Variables (Names Only)

- `SNOOKER_API_HEADER` (optional; if empty/unset, backend enters Demo Mode)
- `PORT` (optional; defaults to `3001`)
- Note: `.env.example` documents `# LIVE_POLL_INTERVAL_MS=45000`, but neither server nor client reads `LIVE_POLL_INTERVAL_MS` (source observation).

## External Dependencies

- **Upstream API:** `https://api.snooker.org/` (requires approved `X-Requested-By` header; free for non-commercial use with attribution).
- **Fonts:** `https://fonts.googleapis.com` (`Inter` weights 400–800).

## File Inventory Observations

- **Active frontend files:** `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/api.ts`, `src/storage.ts`, `src/types.ts`, `src/utils.ts`, and 8 components under `src/components/`.
- **Active backend files:** `server/index.ts`, `server/snookerClient.ts`, `server/frameParser.ts`, `server/mockData.ts`, `server/types.ts`.
- **Unused Vite template leftovers tracked in repo:** `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, and `public/icons.svg` (copied into `dist/` — 5.0 KB).
- **PWA files:** `public/manifest.webmanifest` and `public/favicon.svg`. No service worker is registered (offline caching is not implemented).
