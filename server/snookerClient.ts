import { getDefaultRoundName, parseFrameScores } from './frameParser.js'
import {
  DEMO_SEASON,
  MOCK_EVENTS,
  MOCK_PLAYERS,
  MOCK_ROUNDS,
  advanceDemoTick,
  getDemoTick,
  getMockEventsByTour,
  getMockMatches,
  getMockRankings,
} from './mockData.js'
import type {
  ApiMeta,
  ApiResponse,
  MatchStatusCode,
  NormalizedEvent,
  NormalizedMatch,
  NormalizedPlayer,
  NormalizedRankingRow,
  NormalizedRound,
  RawEvent,
  RawMatch,
  RawPlayer,
  RawRanking,
  RawRound,
  TourCode,
} from './types.js'

const BASE_URL = 'https://api.snooker.org/'
const ATTRIBUTION = 'Data provided by snooker.org'

interface CacheEntry<T> {
  data: T
  expiresAt: number
  fetchedAt: string
}

const TTL = {
  SEASON: 24 * 60 * 60_000,
  PLAYERS: 24 * 60 * 60_000,
  PLAYER: 24 * 60 * 60_000,
  EVENTS: 6 * 60 * 60_000,
  EVENT: 6 * 60 * 60_000,
  ROUNDS: 24 * 60 * 60_000,
  LIVE: 35_000,
  EVENT_MATCHES_ACTIVE: 60_000,
  EVENT_MATCHES_DONE: 12 * 60 * 60_000,
  UPCOMING: 15 * 60_000,
  RESULTS: 10 * 60_000,
  RANKINGS: 6 * 60 * 60_000,
}

export class SnookerService {
  private cache = new Map<string, CacheEntry<unknown>>()
  private playerMap = new Map<number, NormalizedPlayer>()
  private eventMap = new Map<number, RawEvent>()
  private roundMap = new Map<string, RawRound>() // `${eventId}:${round}`
  private lastRateLimitAt = 0
  private inflight = new Map<string, Promise<unknown>>()
  private activeSeason: number | null = null

  private getHeaderValue(): string {
    return (process.env.SNOOKER_API_HEADER || '').trim()
  }

  public isLiveMode(): boolean {
    return this.getHeaderValue().length > 0
  }

  public getMode(): 'live' | 'demo' {
    return this.isLiveMode() ? 'live' : 'demo'
  }

  private getCached<T>(key: string): CacheEntry<T> | null {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined
    if (!entry) return null
    if (Date.now() > entry.expiresAt) return null
    return entry
  }

  private getStale<T>(key: string): CacheEntry<T> | null {
    return (this.cache.get(key) as CacheEntry<T> | undefined) ?? null
  }

  private setCache<T>(key: string, data: T, ttlMs: number): CacheEntry<T> {
    const entry: CacheEntry<T> = {
      data,
      expiresAt: Date.now() + ttlMs,
      fetchedAt: new Date().toISOString(),
    }
    this.cache.set(key, entry)
    return entry
  }

  public clearCache(): void {
    this.cache.clear()
    this.activeSeason = null
  }

  public simulateDemoUpdate(): { tick: number } {
    this.cache.clear()
    return { tick: advanceDemoTick() }
  }

  private async fetchUpstream<T>(query: string, ttlMs: number, force = false): Promise<{ data: T; cached: boolean; fetchedAt: string; rateLimited: boolean }> {
    const cacheKey = `upstream:${query}`
    if (!force) {
      const hit = this.getCached<T>(cacheKey)
      if (hit) {
        return { data: hit.data, cached: true, fetchedAt: hit.fetchedAt, rateLimited: false }
      }
    }

    const existing = this.inflight.get(cacheKey)
    if (existing) {
      const res = (await existing) as { data: T; cached: boolean; fetchedAt: string; rateLimited: boolean }
      return { ...res, cached: true }
    }

    const task = (async () => {
      const url = `${BASE_URL}?${query}`
      const headerVal = this.getHeaderValue()
      let lastError: Error | null = null
      let rateLimited = false

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 10_000)

          const response = await fetch(url, {
            headers: {
              'X-Requested-By': headerVal,
              Accept: 'application/json',
            },
            signal: controller.signal,
          })
          clearTimeout(timeout)

          if (response.status === 403 || response.status === 429) {
            rateLimited = true
            this.lastRateLimitAt = Date.now()
            const backoff = 1200 * Math.pow(2, attempt)
            await new Promise((r) => setTimeout(r, backoff))
            lastError = new Error(`snooker.org rate limit (${response.status})`)
            continue
          }

          if (!response.ok) {
            throw new Error(`snooker.org HTTP ${response.status} for ${query}`)
          }

          const json = (await response.json()) as T
          const saved = this.setCache(cacheKey, json, ttlMs)
          return { data: saved.data, cached: false, fetchedAt: saved.fetchedAt, rateLimited: false }
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err))
          if (attempt < 2 && !lastError.message.includes('HTTP 404')) {
            await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
          }
        }
      }

      const stale = this.getStale<T>(cacheKey)
      if (stale) {
        return { data: stale.data, cached: true, fetchedAt: stale.fetchedAt, rateLimited }
      }
      throw lastError ?? new Error(`Failed to fetch ${query}`)
    })()

    this.inflight.set(cacheKey, task)
    try {
      return await task
    } finally {
      this.inflight.delete(cacheKey)
    }
  }

  private normalizePlayer(raw: RawPlayer): NormalizedPlayer {
    const fullName =
      raw.FullName?.trim() ||
      [raw.FirstName, raw.MiddleName, raw.LastName].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() ||
      raw.TeamName?.trim() ||
      'TBD'
    const shortName = raw.UsedShortName?.trim() || raw.ShortName?.trim() || raw.LastName?.trim() || fullName
    return {
      id: raw.ID,
      name: fullName,
      shortName,
      nationality: raw.Nationality || '',
      highestRank: raw.HighestRank && raw.HighestRank > 0 ? raw.HighestRank : undefined,
      wikipediaUrl: raw.WikipediaURL || undefined,
      firstSeasonAsPro: raw.FirstSeasonAsPro || undefined,
      numRankingTitles: raw.NumRankingTitles || undefined,
      numMaximums: raw.NumMaximums || undefined,
      photo: raw.Photo || undefined,
    }
  }

  private buildUnknownPlayer(id: number): NormalizedPlayer {
    if (!id || id <= 0) {
      return { id: 0, name: 'TBD', shortName: 'TBD', nationality: '' }
    }
    return { id, name: `Player #${id}`, shortName: `Player #${id}`, nationality: '' }
  }

  private async ensureDemoIndex(): Promise<void> {
    if (this.playerMap.size === 0 || !this.playerMap.has(5)) {
      for (const p of MOCK_PLAYERS) {
        this.playerMap.set(p.ID, this.normalizePlayer(p))
      }
    }
    for (const e of MOCK_EVENTS) {
      this.eventMap.set(e.ID, e)
    }
    for (const [eventIdStr, rounds] of Object.entries(MOCK_ROUNDS)) {
      const eventId = Number(eventIdStr)
      for (const r of rounds) {
        this.roundMap.set(`${eventId}:${r.Round}`, r)
      }
    }
  }

  public async getCurrentSeason(): Promise<number> {
    if (!this.isLiveMode()) return DEMO_SEASON
    if (this.activeSeason) return this.activeSeason

    const res = await this.fetchUpstream<RawSeason | RawSeason[]>('t=20', TTL.SEASON)
    const obj = Array.isArray(res.data) ? res.data[0] : res.data
    const season = obj?.CurrentSeason ?? new Date().getFullYear()
    this.activeSeason = season
    return season
  }

  private async ensurePlayersLoaded(season: number): Promise<void> {
    if (!this.isLiveMode()) {
      await this.ensureDemoIndex()
      return
    }
    const cacheKey = `players-loaded:${season}`
    if (this.getCached<boolean>(cacheKey)) return

    try {
      const proPlayers = await this.fetchUpstream<RawPlayer[]>(`t=10&st=p&s=${season}`, TTL.PLAYERS)
      if (Array.isArray(proPlayers.data)) {
        for (const p of proPlayers.data) {
          if (p && p.ID) this.playerMap.set(p.ID, this.normalizePlayer(p))
        }
      }
      this.setCache(cacheKey, true, TTL.PLAYERS)
    } catch {
      // Non-fatal: individual lookups can still happen lazily
    }
  }

  private async resolvePlayer(playerId: number): Promise<NormalizedPlayer> {
    if (!playerId || playerId <= 0) return this.buildUnknownPlayer(0)
    const existing = this.playerMap.get(playerId)
    if (existing) return existing

    if (!this.isLiveMode()) return this.buildUnknownPlayer(playerId)

    try {
      const res = await this.fetchUpstream<RawPlayer[]>(`p=${playerId}`, TTL.PLAYER)
      const raw = Array.isArray(res.data) ? res.data[0] : undefined
      if (raw && raw.ID) {
        const norm = this.normalizePlayer(raw)
        this.playerMap.set(raw.ID, norm)
        return norm
      }
    } catch {
      // Fall back to placeholder
    }
    return this.buildUnknownPlayer(playerId)
  }

  private async ensureEventsIndexed(season: number, tour: TourCode = 'main'): Promise<void> {
    if (!this.isLiveMode()) {
      await this.ensureDemoIndex()
      return
    }
    try {
      const res = await this.fetchUpstream<RawEvent[]>(`t=5&s=${season}&tr=${tour}`, TTL.EVENTS)
      if (Array.isArray(res.data)) {
        for (const ev of res.data) {
          if (ev && ev.ID) this.eventMap.set(ev.ID, ev)
        }
      }
    } catch {
      // Ignore; single event lookup can fill gaps
    }
  }

  private async ensureEventIndexed(eventId: number): Promise<RawEvent | undefined> {
    if (!this.isLiveMode()) {
      await this.ensureDemoIndex()
      return this.eventMap.get(eventId)
    }
    const hit = this.eventMap.get(eventId)
    if (hit) return hit

    try {
      const res = await this.fetchUpstream<RawEvent[]>(`e=${eventId}`, TTL.EVENT)
      const raw = Array.isArray(res.data) ? res.data[0] : undefined
      if (raw && raw.ID) {
        this.eventMap.set(raw.ID, raw)
        return raw
      }
    } catch {
      // Ignore
    }
    return undefined
  }

  private async ensureRoundsIndexed(eventId: number): Promise<void> {
    if (!this.isLiveMode()) {
      await this.ensureDemoIndex()
      return
    }
    const flagKey = `rounds-loaded:${eventId}`
    if (this.getCached<boolean>(flagKey)) return

    try {
      const res = await this.fetchUpstream<RawRound[]>(`t=12&e=${eventId}`, TTL.ROUNDS)
      if (Array.isArray(res.data)) {
        for (const r of res.data) {
          if (r && r.Round) this.roundMap.set(`${eventId}:${r.Round}`, r)
        }
      }
      this.setCache(flagKey, true, TTL.ROUNDS)
    } catch {
      // Ignore; default round names exist
    }
  }

  private normalizeEvent(raw: RawEvent): NormalizedEvent {
    const defChamp = raw.DefendingChampion ? this.playerMap.get(raw.DefendingChampion) : undefined
    return {
      id: raw.ID,
      name: raw.Name,
      shortName: raw.ShortName?.trim() || raw.Name,
      sponsor: raw.Sponsor || undefined,
      season: raw.Season,
      tour: raw.Tour || 'main',
      type: raw.Type || 'Event',
      startDate: raw.StartDate,
      endDate: raw.EndDate,
      venue: raw.Venue || undefined,
      city: raw.City || undefined,
      country: raw.Country || undefined,
      format: raw.Format || undefined,
      valueType: raw.ValueType || undefined,
      defendingChampionId: raw.DefendingChampion || undefined,
      defendingChampionName: defChamp?.name,
      numUpcoming: raw.NumUpcoming,
      numActive: raw.NumActive,
      numResults: raw.NumResults,
      note: raw.Note || raw.CommonNote || undefined,
    }
  }

  private async normalizeMatches(rawMatches: RawMatch[], fallbackTour = 'main'): Promise<NormalizedMatch[]> {
    // Index unique event IDs and player IDs lazily (capped for live politeness)
    const eventIds = Array.from(new Set(rawMatches.map((m) => m.EventID).filter(Boolean)))
    const missingEvents = eventIds.filter((id) => !this.eventMap.has(id)).slice(0, 8)
    await Promise.all(missingEvents.map((id) => this.ensureEventIndexed(id)))

    // Load rounds for up to 8 active events
    await Promise.all(eventIds.slice(0, 8).map((id) => this.ensureRoundsIndexed(id)))

    // Resolve missing players (cap to avoid hammering upstream)
    const missingPlayerIds = new Set<number>()
    for (const m of rawMatches) {
      if (m.Player1ID > 0 && !this.playerMap.has(m.Player1ID)) missingPlayerIds.add(m.Player1ID)
      if (m.Player2ID > 0 && !this.playerMap.has(m.Player2ID)) missingPlayerIds.add(m.Player2ID)
    }
    const idsToFetch = Array.from(missingPlayerIds).slice(0, 12)
    await Promise.all(idsToFetch.map((id) => this.resolvePlayer(id)))

    return rawMatches.map((m) => {
      const ev = this.eventMap.get(m.EventID)
      const round = this.roundMap.get(`${m.EventID}:${m.Round}`)
      const p1 = this.playerMap.get(m.Player1ID) ?? this.buildUnknownPlayer(m.Player1ID)
      const p2 = this.playerMap.get(m.Player2ID) ?? this.buildUnknownPlayer(m.Player2ID)
      const status: MatchStatusCode =
        m.Status === 1 || m.Status === 2 || m.Status === 3 ? m.Status : 0
      const distance = round?.Distance && round.Distance > 0 ? round.Distance : undefined
      const bestOf = distance ? distance * 2 - 1 : undefined

      return {
        key: `${m.EventID}:${m.Round}:${m.Number}`,
        eventId: m.EventID,
        eventName: ev?.Name || `Event #${m.EventID}`,
        eventShortName: ev?.ShortName?.trim() || ev?.Name || `Event #${m.EventID}`,
        eventType: ev?.Type || 'Tournament',
        tour: ev?.Tour || fallbackTour,
        venue: ev?.Venue || undefined,
        city: ev?.City || undefined,
        country: ev?.Country || undefined,
        round: m.Round,
        roundName: round?.RoundName || getDefaultRoundName(m.Round),
        matchNumber: m.Number,
        distance,
        bestOf,
        status,
        player1: p1,
        player2: p2,
        score1: m.Score1 ?? 0,
        score2: m.Score2 ?? 0,
        walkover1: m.Walkover1 || undefined,
        walkover2: m.Walkover2 || undefined,
        winnerId: m.WinnerID && m.WinnerID > 0 ? m.WinnerID : undefined,
        scheduledDate: m.ScheduledDate || m.StartDate || undefined,
        startDate: m.StartDate || undefined,
        endDate: m.EndDate || undefined,
        modDate: m.ModDate || undefined,
        estimated: m.Estimated || undefined,
        tableNo: m.TableNo && m.TableNo > 0 ? m.TableNo : undefined,
        heldOver: m.HeldOver === 1 || undefined,
        frameScoresRaw: m.FrameScores || undefined,
        frames: parseFrameScores(m.FrameScores),
        sessions: m.Sessions || undefined,
        note: m.Note || m.ExtendedNote || undefined,
        liveUrl: m.LiveUrl || undefined,
        detailsUrl: m.DetailsUrl || undefined,
        valueType: ev?.ValueType || undefined,
      }
    })
  }

  private buildMeta(season: number, fetchedAt: string, cached: boolean, rateLimited = false): ApiMeta {
    return {
      mode: this.getMode(),
      season,
      fetchedAt,
      cached,
      rateLimited: rateLimited || Date.now() - this.lastRateLimitAt < 60_000,
      attribution: ATTRIBUTION,
      hasHeaderConfigured: this.isLiveMode(),
    }
  }

  public async getStatus(): Promise<{
    mode: 'live' | 'demo'
    hasHeaderConfigured: boolean
    season: number
    demoTick: number
    attribution: string
    cachedEntries: number
    cachedPlayers: number
    rateLimited: boolean
    serverTime: string
  }> {
    let season = DEMO_SEASON
    try {
      season = await this.getCurrentSeason()
    } catch {
      season = new Date().getFullYear()
    }
    return {
      mode: this.getMode(),
      hasHeaderConfigured: this.isLiveMode(),
      season,
      demoTick: getDemoTick(),
      attribution: ATTRIBUTION,
      cachedEntries: this.cache.size,
      cachedPlayers: this.playerMap.size,
      rateLimited: Date.now() - this.lastRateLimitAt < 60_000,
      serverTime: new Date().toISOString(),
    }
  }

  public async getLiveWindow(tour: TourCode = 'main', force = false): Promise<ApiResponse<NormalizedMatch[]>> {
    const season = await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)
    await this.ensureEventsIndexed(season, tour)

    if (!this.isLiveMode()) {
      const now = Date.now()
      const windowMs = 180 * 60_000 // show slightly generous demo live window
      const all = getMockMatches().filter((m) => {
        const ev = this.eventMap.get(m.EventID)
        return (ev?.Tour || 'main') === tour
      })
      const filtered = all.filter((m) => {
        if (m.Status === 1 || m.Status === 2) return true
        if (m.Status === 0 && m.ScheduledDate) {
          const diff = new Date(m.ScheduledDate).getTime() - now
          return diff >= -60 * 60_000 && diff <= windowMs
        }
        if (m.Status === 3 && (m.EndDate || m.ScheduledDate)) {
          const diff = now - new Date(m.EndDate || m.ScheduledDate || 0).getTime()
          return diff >= 0 && diff <= 240 * 60_000
        }
        return false
      })
      const data = await this.normalizeMatches(filtered, tour)
      return {
        meta: this.buildMeta(season, new Date().toISOString(), false),
        data,
      }
    }

    const res = await this.fetchUpstream<RawMatch[]>(`t=17&tr=${encodeURIComponent(tour)}`, TTL.LIVE, force)
    const raw = Array.isArray(res.data) ? res.data : []
    const data = await this.normalizeMatches(raw, tour)
    return {
      meta: this.buildMeta(season, res.fetchedAt, res.cached, res.rateLimited),
      data,
    }
  }

  public async getUpcoming(tour: TourCode = 'main', force = false): Promise<ApiResponse<NormalizedMatch[]>> {
    const season = await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)
    await this.ensureEventsIndexed(season, tour)

    if (!this.isLiveMode()) {
      const raw = getMockMatches().filter((m) => {
        const ev = this.eventMap.get(m.EventID)
        return (ev?.Tour || 'main') === tour && m.Status === 0
      })
      const data = await this.normalizeMatches(raw, tour)
      data.sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''))
      return { meta: this.buildMeta(season, new Date().toISOString(), false), data }
    }

    const res = await this.fetchUpstream<RawMatch[]>(`t=14&tr=${encodeURIComponent(tour)}`, TTL.UPCOMING, force)
    const raw = Array.isArray(res.data) ? res.data : []
    const data = await this.normalizeMatches(raw, tour)
    data.sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''))
    return { meta: this.buildMeta(season, res.fetchedAt, res.cached, res.rateLimited), data }
  }

  public async getRecentResults(tour: TourCode = 'main', days = 2, force = false): Promise<ApiResponse<NormalizedMatch[]>> {
    const clampedDays = Math.min(7, Math.max(0, Number.isFinite(days) ? Math.floor(days) : 2))
    const season = await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)
    await this.ensureEventsIndexed(season, tour)

    if (!this.isLiveMode()) {
      const cutoff = Date.now() - Math.max(clampedDays, 1) * 24 * 60 * 60_000 - 12 * 60 * 60_000
      const raw = getMockMatches().filter((m) => {
        const ev = this.eventMap.get(m.EventID)
        if ((ev?.Tour || 'main') !== tour || m.Status !== 3) return false
        if (clampedDays === 0) {
          const ts = new Date(m.EndDate || m.ScheduledDate || 0).getTime()
          return Date.now() - ts <= 24 * 60 * 60_000
        }
        const ts = new Date(m.EndDate || m.ScheduledDate || 0).getTime()
        return ts >= cutoff || (clampedDays >= 7 && ts >= Date.now() - 30 * 24 * 60 * 60_000)
      })
      const data = await this.normalizeMatches(raw, tour)
      data.sort((a, b) => (b.endDate || b.scheduledDate || '').localeCompare(a.endDate || a.scheduledDate || ''))
      return { meta: this.buildMeta(season, new Date().toISOString(), false), data }
    }

    const res = await this.fetchUpstream<RawMatch[]>(
      `t=15&ds=${clampedDays}&tr=${encodeURIComponent(tour)}`,
      TTL.RESULTS,
      force
    )
    const raw = Array.isArray(res.data) ? res.data : []
    const data = await this.normalizeMatches(raw, tour)
    data.sort((a, b) => (b.endDate || b.scheduledDate || '').localeCompare(a.endDate || a.scheduledDate || ''))
    return { meta: this.buildMeta(season, res.fetchedAt, res.cached, res.rateLimited), data }
  }

  public async getMatch(eventId: number, round: number, matchNumber: number): Promise<ApiResponse<NormalizedMatch | null>> {
    const season = await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)
    await this.ensureEventIndexed(eventId)
    await this.ensureRoundsIndexed(eventId)

    if (!this.isLiveMode()) {
      const found = getMockMatches().find(
        (m) => m.EventID === eventId && m.Round === round && m.Number === matchNumber
      )
      if (!found) {
        return { meta: this.buildMeta(season, new Date().toISOString(), false), data: null }
      }
      const [norm] = await this.normalizeMatches([found])
      return { meta: this.buildMeta(season, new Date().toISOString(), false), data: norm }
    }

    const res = await this.fetchUpstream<RawMatch[]>(
      `e=${eventId}&r=${round}&n=${matchNumber}`,
      TTL.LIVE,
      false
    )
    const raw = Array.isArray(res.data) ? res.data[0] : undefined
    if (!raw) {
      return { meta: this.buildMeta(season, res.fetchedAt, res.cached, res.rateLimited), data: null }
    }
    const [norm] = await this.normalizeMatches([raw])
    return { meta: this.buildMeta(season, res.fetchedAt, res.cached, res.rateLimited), data: norm }
  }

  public async getEvents(tour: TourCode = 'main', requestedSeason?: number): Promise<ApiResponse<NormalizedEvent[]>> {
    const season = requestedSeason && requestedSeason > 1990 ? requestedSeason : await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)

    if (!this.isLiveMode()) {
      await this.ensureDemoIndex()
      const events = getMockEventsByTour(tour)
        .map((e) => this.normalizeEvent(e))
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
      return { meta: this.buildMeta(season, new Date().toISOString(), false), data: events }
    }

    const res = await this.fetchUpstream<RawEvent[]>(
      `t=5&s=${season}&tr=${encodeURIComponent(tour)}`,
      TTL.EVENTS
    )
    const raw = Array.isArray(res.data) ? res.data : []
    for (const ev of raw) {
      if (ev && ev.ID) this.eventMap.set(ev.ID, ev)
    }
    const events = raw
      .map((e) => this.normalizeEvent(e))
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''))
    return { meta: this.buildMeta(season, res.fetchedAt, res.cached, res.rateLimited), data: events }
  }

  public async getEventDetail(eventId: number): Promise<ApiResponse<{
    event: NormalizedEvent | null
    rounds: NormalizedRound[]
    matches: NormalizedMatch[]
  }>> {
    const season = await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)
    const rawEvent = await this.ensureEventIndexed(eventId)
    await this.ensureRoundsIndexed(eventId)

    let rawMatches: RawMatch[] = []
    let fetchedAt = new Date().toISOString()
    let cached = false
    let rateLimited = false

    if (!this.isLiveMode()) {
      rawMatches = getMockMatches().filter((m) => m.EventID === eventId)
    } else {
      const hasEnded = rawEvent?.EndDate ? new Date(rawEvent.EndDate).getTime() < Date.now() - 48 * 3600_000 : false
      const res = await this.fetchUpstream<RawMatch[]>(
        `t=6&e=${eventId}`,
        hasEnded ? TTL.EVENT_MATCHES_DONE : TTL.EVENT_MATCHES_ACTIVE
      )
      rawMatches = Array.isArray(res.data) ? res.data : []
      fetchedAt = res.fetchedAt
      cached = res.cached
      rateLimited = res.rateLimited
    }

    const matches = await this.normalizeMatches(rawMatches, rawEvent?.Tour || 'main')
    matches.sort((a, b) => {
      if (b.round !== a.round) return b.round - a.round
      return a.matchNumber - b.matchNumber
    })

    // Build rounds summary from indexed roundMap + actual matches
    const roundNums = new Set<number>()
    for (const m of matches) roundNums.add(m.round)
    for (const key of this.roundMap.keys()) {
      if (key.startsWith(`${eventId}:`)) {
        const num = Number(key.split(':')[1])
        if (Number.isFinite(num)) roundNums.add(num)
      }
    }
    const rounds: NormalizedRound[] = Array.from(roundNums)
      .sort((a, b) => b - a)
      .map((rNum) => {
        const r = this.roundMap.get(`${eventId}:${rNum}`)
        const dist = r?.Distance && r.Distance > 0 ? r.Distance : undefined
        return {
          round: rNum,
          name: r?.RoundName || getDefaultRoundName(rNum),
          distance: dist,
          bestOf: dist ? dist * 2 - 1 : undefined,
          numMatches: r?.NumMatches || matches.filter((m) => m.round === rNum).length,
          money: r?.Money && r.Money > 0 ? r.Money : undefined,
          currency: r?.Currency || 'GBP',
        }
      })

    return {
      meta: this.buildMeta(season, fetchedAt, cached, rateLimited),
      data: {
        event: rawEvent ? this.normalizeEvent(rawEvent) : null,
        rounds,
        matches,
      },
    }
  }

  public async getRankings(rankingType = 'MoneyRankings', requestedSeason?: number): Promise<ApiResponse<NormalizedRankingRow[]>> {
    const season = requestedSeason && requestedSeason > 1990 ? requestedSeason : await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)

    const allowed = new Set([
      'MoneyRankings',
      'OneYearMoneyRankings',
      'ProjectedMoneyRankings',
      'MoneySeedings',
      'QTRankings',
      'WomensRankings',
    ])
    const rt = allowed.has(rankingType) ? rankingType : 'MoneyRankings'

    const prevTypeMap: Record<string, string | undefined> = {
      MoneyRankings: 'PrevMoneyRankings',
      OneYearMoneyRankings: 'PrevOneYearMoneyRankings',
      MoneySeedings: 'PrevMoneySeedings',
      QTRankings: 'PrevQTRankings',
      WomensRankings: 'PrevWomensRankings',
    }
    const prevType = prevTypeMap[rt]

    let rawList: RawRanking[] = []
    let prevList: RawRanking[] = []
    let fetchedAt = new Date().toISOString()
    let cached = false
    let rateLimited = false

    if (!this.isLiveMode()) {
      rawList = getMockRankings(rt, season)
      if (prevType === 'PrevMoneyRankings') {
        prevList = getMockRankings('PrevMoneyRankings', season)
      }
    } else {
      const res = await this.fetchUpstream<RawRanking[]>(
        `rt=${encodeURIComponent(rt)}&s=${season}`,
        TTL.RANKINGS
      )
      rawList = Array.isArray(res.data) ? res.data : []
      fetchedAt = res.fetchedAt
      cached = res.cached
      rateLimited = res.rateLimited

      if (prevType) {
        try {
          const prevRes = await this.fetchUpstream<RawRanking[]>(
            `rt=${encodeURIComponent(prevType)}&s=${season}`,
            TTL.RANKINGS
          )
          prevList = Array.isArray(prevRes.data) ? prevRes.data : []
        } catch {
          // Non-fatal: deltas just omitted
        }
      }
    }

    const prevPosByPlayer = new Map<number, number>()
    for (const row of prevList) {
      if (row && row.PlayerID) prevPosByPlayer.set(row.PlayerID, row.Position)
    }

    // Resolve any missing players in top 32
    const missing = rawList
      .slice(0, 32)
      .map((r) => r.PlayerID)
      .filter((id) => id > 0 && !this.playerMap.has(id))
      .slice(0, 12)
    await Promise.all(missing.map((id) => this.resolvePlayer(id)))

    const rows: NormalizedRankingRow[] = rawList.map((r) => {
      const player = this.playerMap.get(r.PlayerID) ?? this.buildUnknownPlayer(r.PlayerID)
      const prevPos = prevPosByPlayer.get(r.PlayerID)
      const delta = typeof prevPos === 'number' ? prevPos - r.Position : undefined
      return {
        position: r.Position,
        previousPosition: prevPos,
        delta,
        player,
        sum: r.Sum ?? 0,
        currency: rt === 'QTRankings' ? 'PTS' : 'GBP',
        type: rt,
        season: r.Season || season,
      }
    })

    return { meta: this.buildMeta(season, fetchedAt, cached, rateLimited), data: rows }
  }

  public async searchPlayers(q: string): Promise<ApiResponse<NormalizedPlayer[]>> {
    const season = await this.getCurrentSeason()
    await this.ensurePlayersLoaded(season)
    const term = q.trim().toLowerCase()
    const all = Array.from(this.playerMap.values())
    const matches = term
      ? all.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.nationality.toLowerCase().includes(term)
        )
      : all.slice(0, 30)
    return {
      meta: this.buildMeta(season, new Date().toISOString(), true),
      data: matches.slice(0, 40),
    }
  }
}

interface RawSeason {
  CurrentSeason?: number
}
