export type TourCode = 'main' | 'q' | 'women' | 'seniors'

export type MatchStatusCode = 0 | 1 | 2 | 3

export type RankingType =
  | 'MoneyRankings'
  | 'OneYearMoneyRankings'
  | 'ProjectedMoneyRankings'
  | 'MoneySeedings'
  | 'WomensRankings'
  | 'QTRankings'

export type MainTab = 'live' | 'tournaments' | 'rankings' | 'favorites'
export type LiveSubTab = 'today' | 'upcoming' | 'results'

export interface ParsedFrame {
  frame: number
  score1: number
  score2: number
  break1?: number
  break2?: number
  winner: 1 | 2 | 0
  isCentury1: boolean
  isCentury2: boolean
  raw: string
}

export interface NormalizedPlayer {
  id: number
  name: string
  shortName: string
  nationality: string
  highestRank?: number
  wikipediaUrl?: string
  firstSeasonAsPro?: number
  numRankingTitles?: number
  numMaximums?: number
  photo?: string
}

export interface NormalizedEvent {
  id: number
  name: string
  shortName: string
  sponsor?: string
  season: number
  tour: string
  type: string
  startDate: string
  endDate: string
  venue?: string
  city?: string
  country?: string
  format?: number
  valueType?: string
  defendingChampionId?: number
  defendingChampionName?: string
  numUpcoming?: number
  numActive?: number
  numResults?: number
  note?: string
}

export interface NormalizedMatch {
  key: string
  eventId: number
  eventName: string
  eventShortName: string
  eventType: string
  tour: string
  venue?: string
  city?: string
  country?: string
  round: number
  roundName: string
  matchNumber: number
  distance?: number
  bestOf?: number
  status: MatchStatusCode
  player1: NormalizedPlayer
  player2: NormalizedPlayer
  score1: number
  score2: number
  walkover1?: boolean
  walkover2?: boolean
  winnerId?: number
  scheduledDate?: string
  startDate?: string
  endDate?: string
  modDate?: string
  estimated?: boolean
  tableNo?: number
  heldOver?: boolean
  frameScoresRaw?: string
  frames: ParsedFrame[]
  sessions?: string
  note?: string
  liveUrl?: string
  detailsUrl?: string
  valueType?: string
}

export interface NormalizedRankingRow {
  position: number
  previousPosition?: number
  delta?: number
  player: NormalizedPlayer
  sum: number
  currency: string
  type: string
  season: number
}

export interface NormalizedRound {
  round: number
  name: string
  distance?: number
  bestOf?: number
  numMatches?: number
  money?: number
  currency?: string
}

export interface ApiMeta {
  mode: 'live' | 'demo'
  season: number
  fetchedAt: string
  cached: boolean
  rateLimited?: boolean
  attribution: string
  hasHeaderConfigured: boolean
}

export interface ApiResponse<T> {
  meta: ApiMeta
  data: T
}

export interface StatusResponse {
  mode: 'live' | 'demo'
  hasHeaderConfigured: boolean
  season: number
  demoTick: number
  attribution: string
  cachedEntries: number
  cachedPlayers: number
  rateLimited: boolean
  serverTime: string
}

export interface EventDetailData {
  event: NormalizedEvent | null
  rounds: NormalizedRound[]
  matches: NormalizedMatch[]
}
