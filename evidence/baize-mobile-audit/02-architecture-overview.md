# 02 — Architecture Overview

## End-to-End Data Flow

```mermaid
flowchart LR
  subgraph Client["Frontend (React 19 + Vite 8 + TanStack Query)"]
    UI["App.tsx + 8 Components"]
    LS["localStorage\n(favPlayers, favMatches)"]
    API["src/api.ts\n(/api/* fetch wrapper)"]
    UI <--> LS
    UI --> API
  end

  subgraph Server["Backend Proxy (Express 5 + Node 22)"]
    ROUTES["server/index.ts\n(REST routes + SPA static)"]
    SVC["SnookerService\n(server/snookerClient.ts)"]
    CACHE["In-memory Maps\ncache / playerMap / eventMap / roundMap"]
    PARSER["parseFrameScores()\n(server/frameParser.ts)"]
    MOCK["Demo Fixtures\n(server/mockData.ts)"]
    ROUTES --> SVC
    SVC <--> CACHE
    SVC --> PARSER
    SVC -. "SNOOKER_API_HEADER unset" .-> MOCK
  end

  UP["api.snooker.org\n(X-Requested-By header)"]

  API -->|"Vite dev proxy /api -> :3001\n(Prod: same-origin Express)"| ROUTES
  SVC -. "Live mode" .-> UP
```

## Layer Breakdown

### 1. Frontend (`src/`)
- **Routing:** State-driven only (`activeTab`, `liveSubTab`, `selectedEventId`, `selectedMatch` in `src/App.tsx`). No React Router, hash routing, or History API synchronization.
- **State & Caching:** `@tanstack/react-query` manages server state (`status`, `live`, `upcoming`, `results`, `events`, `event-detail`, `rankings`, `match-detail`). Polling pauses in background tabs (`refetchIntervalInBackground: false`) on `liveQuery`.
- **Persistence:** `src/storage.ts` reads/writes `baize:favPlayers:v1` and `baize:favMatches:v1`. Defaults `favPlayers` to `[5, 12]` when key is absent.
- **Styling:** Single Vanilla CSS file (`src/index.css`, ~22.4 KB built) using CSS custom properties for the dark baize-green broadcast theme. Responsive breakpoint sits at `@media (max-width: 820px)` and `@media (max-width: 480px)`.

### 2. Backend (`server/`)
- **Express 5 server (`server/index.ts`):** Exposes `/api/status`, `/api/live`, `/api/upcoming`, `/api/results`, `/api/match`, `/api/events`, `/api/events/:eventId`, `/api/rankings`, `/api/players/search`, `/api/demo/tick`, and `/api/cache/clear`. Serves `dist/` statically with `/{*splat}` SPA fallback when `dist/` exists.
- **Proxy Adapter (`server/snookerClient.ts`):**
  - Attaches `X-Requested-By` header server-side when `SNOOKER_API_HEADER` is set.
  - Uses composite match key `${EventID}:${Round}:${Number}` instead of snooker.org's unstable `ID`.
  - Deduplicates concurrent upstream requests via `this.inflight` Map.
  - Falls back to stale cache entries on upstream error.
  - Uses `mockData.ts` seamlessly when `SNOOKER_API_HEADER` is empty.
- **Frame Parser (`server/frameParser.ts`):** Regex-based parsing of `FrameScores` strings plus round-name fallback lookup table.

### 3. Attribution & Terms
- Footer links to `https://api.snooker.org/` with non-commercial credit.
- Match drawer footer notes `"Near-live frame score feed · Data provided by snooker.org"`.
