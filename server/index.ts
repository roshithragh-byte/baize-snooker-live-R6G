import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SnookerService } from './snookerClient.js'
import type { TourCode } from './types.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function parseTour(val: unknown): TourCode {
  if (val === 'q' || val === 'women' || val === 'seniors' || val === 'main') {
    return val
  }
  return 'main'
}

export function createApp(
  snooker = new SnookerService(),
  options: { serveStatic?: boolean } = {},
): express.Express {
  const app = express()
  const serveStatic = options.serveStatic ?? process.env.VERCEL !== '1'

  app.use(cors())
  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      mode: snooker.getMode(),
      demo: !snooker.isLiveMode(),
      serverTime: new Date().toISOString(),
    })
  })

  app.get('/api/status', async (_req, res) => {
    try {
      const status = await snooker.getStatus()
      res.json(status)
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Status check failed' })
    }
  })

  app.post('/api/demo/tick', (_req, res) => {
    if (snooker.isLiveMode()) {
      res.status(400).json({ error: 'Demo tick is only available in Demo Mode' })
      return
    }
    res.json(snooker.simulateDemoUpdate())
  })

  app.get('/api/live', async (req, res) => {
    try {
      const tour = parseTour(req.query.tour)
      const payload = await snooker.getLiveWindow(tour)
      res.json(payload)
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load live scores' })
    }
  })

  app.get('/api/upcoming', async (req, res) => {
    try {
      const tour = parseTour(req.query.tour)
      const payload = await snooker.getUpcoming(tour)
      res.json(payload)
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load upcoming matches' })
    }
  })

  app.get('/api/results', async (req, res) => {
    try {
      const tour = parseTour(req.query.tour)
      const days = req.query.days !== undefined ? Number(req.query.days) : 2
      const payload = await snooker.getRecentResults(tour, days)
      res.json(payload)
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load results' })
    }
  })

app.get('/api/match', async (req, res) => {
  try {
    const e = Number(req.query.e)
    const r = Number(req.query.r)
    const n = Number(req.query.n)
    if (!Number.isFinite(e) || !Number.isFinite(r) || !Number.isFinite(n)) {
      res.status(400).json({ error: 'Query parameters e, r, and n are required' })
      return
    }
    const payload = await snooker.getMatch(e, r, n)
    if (!payload.data) {
      res.status(404).json({ error: 'Match not found' })
      return
    }
    res.json(payload)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load match detail' })
  }
})

app.get('/api/events', async (req, res) => {
  try {
    const tour = parseTour(req.query.tour)
    const season = req.query.season ? Number(req.query.season) : undefined
    const payload = await snooker.getEvents(tour, season)
    res.json(payload)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load events' })
  }
})

app.get('/api/events/:eventId', async (req, res) => {
  try {
    const eventId = Number(req.params.eventId)
    if (!Number.isFinite(eventId)) {
      res.status(400).json({ error: 'Invalid eventId' })
      return
    }
    const payload = await snooker.getEventDetail(eventId)
    res.json(payload)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load tournament draw' })
  }
})

app.get('/api/rankings', async (req, res) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type : 'MoneyRankings'
    const season = req.query.season ? Number(req.query.season) : undefined
    const payload = await snooker.getRankings(type, season)
    res.json(payload)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to load rankings' })
  }
})

app.get('/api/players/search', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : ''
    const payload = await snooker.searchPlayers(q)
    res.json(payload)
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to search players' })
  }
})

  // Serve built frontend in production (local Express server; Vercel CDN serves dist/)
  const distDir = path.resolve(__dirname, '../dist')
  if (serveStatic && fs.existsSync(distDir)) {
    app.use(express.static(distDir))
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'))
    })
  }

  return app
}

const isMain = Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const port = Number(process.env.PORT || 3001)
  const snooker = new SnookerService()
  const app = createApp(snooker)
  app.listen(port, () => {
    const modeLabel = snooker.isLiveMode()
      ? 'LIVE (api.snooker.org with X-Requested-By)'
      : 'DEMO (mock fixtures — set SNOOKER_API_HEADER in .env for live data)'
    console.log(`[Baize Server] Listening on http://localhost:${port} · Mode: ${modeLabel}`)
  })
}
