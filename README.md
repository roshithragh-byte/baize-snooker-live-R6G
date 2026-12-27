# Baize — Snooker Scores & Live Updates

Personal snooker scores, upcoming schedule, tournament draws, and world rankings powered by the free [`snooker.org`](https://api.snooker.org/) API.

## Quick Start

```bash
npm install
npm run dev
```

This runs:
- **Express API proxy** on `http://localhost:3001`
- **Vite React frontend** on `http://localhost:5173` (proxies `/api` → `:3001`)

Out of the box, the app starts in **Demo Mode** with realistic time-relative sample fixtures so you can explore live updates, frame-by-frame details, tournament draws, and rankings immediately. Click **Simulate frame** in the status bar to preview the live score-flash animation.

## Enabling Live `snooker.org` Data

1. Request an approved `X-Requested-By` header value from `webmaster@snooker.org`.
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Set your approved value:
   ```env
   SNOOKER_API_HEADER=your-approved-header-value
   PORT=3001
   ```
4. Restart `npm run dev` (or `npm start` for production).

## Production Build

```bash
npm run typecheck
npm run build
npm start
```

## API Architecture

All upstream calls go through `server/snookerClient.ts`:
- Attaches `X-Requested-By` server-side (never exposed to browser clients)
- Caches static vs. live payloads separately with TTLs and stale-on-error fallback
- Retries `403`/`429` responses with exponential backoff
- Keys matches internally by the stable composite key `(EventID, Round, Number)` instead of `ID`
- Bootstraps season (`?t=20`), players (`?t=10`), events (`?t=5`), and rounds (`?t=12`)
- Powers Live & Today (`?t=17`), Upcoming (`?t=14`), Recent Results (`?t=15`), Match Detail (`?e=&r=&n=`), Tournament Draw (`?t=6`, `?e=`), and Rankings (`?rt=&s=`)

## Attribution

Data provided by [snooker.org](https://api.snooker.org/) for non-commercial personal use.
