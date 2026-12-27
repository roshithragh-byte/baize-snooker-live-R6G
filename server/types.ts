export type TourCode = 'main' | 'q' | 'women' | 'seniors'

export type MatchStatusCode = 0 | 1 | 2 | 3
// 0 = Not started, 1 = Ongoing, 2 = On break (between sessions), 3 = Finished

export interface RawEvent {
  ID: number
  Name: string
  StartDate: string
  EndDate: string
  Sponsor?: string
  Season: number
  Type: string // e.g. 'Ranking', 'Invitational', 'Qualifying'
  Num?: number
  Venue?: string
  City?: string
  Country?: string
  Discipline?: string
  Main?: number
  Sex?: string
  AgeGroup?: string
  Url?: string
  Related?: string
  Stage?: string
  ValueType?: string // e.g. 'CLR' when draws allowed
  ShortName?: string
  WorldSnookerId?: number
  RankingType?: string
  EventPredictionID?: number
  Room?: string
  Format?: number // 1=Cup, 2=Round-robin, 3=Cup and round-robin
  Twitter?: string
  HashTag?: string
  ConversionRate?: number
  AllRoundsAdded?: boolean
  PhotoURLs?: string
  NumCompetitors?: number
  NumUpcoming?: number
  NumActive?: number
  NumResults?: number
  Note?: string
  CommonNote?: string
  DefendingChampion?: number
  PreviousEdition?: number
  Tour?: string
}

export interface RawPlayer {
  ID: number
  Type?: number
  FirstName: string
  MiddleName?: string
  LastName: string
  TeamName?: string
  TeamNumber?: number
  TeamSeason?: number
  ShortName?: string
  Nationality?: string
  Sex?: string
  BioPage?: string
  Born?: string
  Twitter?: string
  SurnameFirst?: boolean
  License?: string
  Club?: string
  URL?: string
  Photo?: string
  PhotoSource?: string
  FirstSeasonAsPro?: number
  LastSeasonAsPro?: number
  Info?: string
  NumRankingTitles?: number
  NumMaximums?: number
  Died?: string
  HighestRank?: number
  WikipediaURL?: string
  UsedShortName?: string
  FullName?: string
}

export interface RawMatch {
  ID?: number // Unstable per snooker.org docs — never use as key!
  EventID: number
  Round: number
  Number: number
  Player1ID: number
  Score1: number
  Walkover1?: boolean
  Player2ID: number
  Score2: number
  Walkover2?: boolean
  WinnerID?: number
  Unfinished?: boolean
  OnBreak?: boolean
  Status: number
  WorldSnookerID?: number
  LiveUrl?: string
  DetailsUrl?: string
  PointsDropped?: boolean
  ShowCommonNote?: boolean
  Estimated?: boolean
  Type?: number
  TableNo?: number
  VideoURL?: string
  InitDate?: string
  ModDate?: string
  StartDate?: string
  EndDate?: string
  ScheduledDate?: string
  FrameScores?: string
  Sessions?: string
  Note?: string
  ExtendedNote?: string
  HeldOver?: number
}

export interface RawRound {
  Round: number
  RoundName: string
  EventID?: number
  MainEvent?: number
  Distance?: number // frames needed to win (best of 2*Distance - 1)
  NumLeft?: number
  NumMatches?: number
  Note?: string
  ValueType?: string
  Rank?: number
  Money?: number
  SeedGetsHalf?: number
  ActualMoney?: number
  Currency?: string
  ConversionRate?: number
  Points?: number
  SeedPoints?: number
}

export interface RawRanking {
  ID?: number
  Position: number
  PlayerID: number
  Season: number
  Sum: number
  Type: string
}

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
  key: string // `${EventID}:${Round}:${Number}` — stable composite key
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
  distance?: number // frames to win
  bestOf?: number // 2*distance - 1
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
  delta?: number // positive = moved up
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
