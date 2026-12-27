import type { NormalizedEvent, NormalizedMatch, TourCode } from './types'

export const TOUR_LABELS: Record<TourCode, string> = {
  main: 'Main Tour',
  q: 'Q Tour',
  women: 'Women',
  seniors: 'Seniors',
}

const COUNTRY_CODES: Record<string, string> = {
  England: 'ENG',
  Scotland: 'SCO',
  Wales: 'WAL',
  'Northern Ireland': 'NIR',
  Ireland: 'IRL',
  China: 'CHN',
  'Hong Kong': 'HKG',
  Australia: 'AUS',
  Belgium: 'BEL',
  Thailand: 'THA',
  Austria: 'AUT',
  Brazil: 'BRA',
  Germany: 'GER',
  India: 'IND',
  Iran: 'IRN',
  Switzerland: 'SUI',
  Poland: 'POL',
  Hungary: 'HUN',
  Pakistan: 'PAK',
  Egypt: 'EGY',
}

const COUNTRY_FLAGS: Record<string, string> = {
  England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  Wales: '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
  'Northern Ireland': '🇬🇧',
  Ireland: '🇮🇪',
  China: '🇨🇳',
  'Hong Kong': '🇭🇰',
  Australia: '🇦🇺',
  Belgium: '🇧🇪',
  Thailand: '🇹🇭',
  Austria: '🇦🇹',
  Brazil: '🇧🇷',
  Germany: '🇩🇪',
  India: '🇮🇳',
  Iran: '🇮🇷',
  Switzerland: '🇨🇭',
  Poland: '🇵🇱',
  Hungary: '🇭🇺',
  Pakistan: '🇵🇰',
  Egypt: '🇪🇬',
}

export function getCountryFlag(nationality?: string): string {
  if (!nationality) return ''
  return COUNTRY_FLAGS[nationality] || '🌐'
}

export function getCountryCode(nationality?: string): string {
  if (!nationality) return ''
  return COUNTRY_CODES[nationality] || nationality.slice(0, 3).toUpperCase()
}

export function formatTimeLocal(iso?: string): string {
  if (!iso) return 'TBD'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'TBD'
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function formatDayHeading(iso?: string): string {
  if (!iso) return 'Date TBD'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Date TBD'
  const now = new Date()
  const todayStr = now.toDateString()
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)

  if (d.toDateString() === todayStr) return 'Today'
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'

  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatShortDate(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function formatDateRange(start?: string, end?: string): string {
  if (!start) return ''
  const s = new Date(start)
  const e = end ? new Date(end) : null
  if (Number.isNaN(s.getTime())) return start
  if (!e || Number.isNaN(e.getTime())) {
    return s.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  }
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()
  if (sameMonth) {
    return `${s.getDate()}–${e.getDate()} ${e.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`
  }
  return `${s.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} – ${e.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`
}

export function formatRelativeTime(iso?: string): string {
  if (!iso) return ''
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (diffSec < 10) return 'just now'
  if (diffSec < 60) return `${diffSec}s ago`
  const diffMin = Math.round(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  return `${Math.round(diffMin / 60)}h ago`
}

export function formatMoney(amount: number, currency = 'GBP'): string {
  if (currency === 'PTS') {
    return `${amount.toLocaleString()} pts`
  }
  return `£${amount.toLocaleString()}`
}

export function getEventPhase(ev: NormalizedEvent): 'live' | 'upcoming' | 'completed' {
  const now = Date.now()
  const start = new Date(ev.startDate).getTime()
  const end = new Date(ev.endDate).getTime() + 24 * 60 * 60_000 - 1
  if (now >= start && now <= end) return 'live'
  if (now < start) return 'upcoming'
  return 'completed'
}

export function getStatusLabel(match: NormalizedMatch): string {
  switch (match.status) {
    case 1: return 'LIVE'
    case 2: return 'BREAK'
    case 3: return 'FT'
    default: return match.estimated ? `~${formatTimeLocal(match.scheduledDate)}` : formatTimeLocal(match.scheduledDate)
  }
}

export function groupMatchesByEvent(matches: NormalizedMatch[]): Array<{
  eventId: number
  eventName: string
  eventType: string
  venue?: string
  city?: string
  country?: string
  matches: NormalizedMatch[]
}> {
  const map = new Map<number, {
    eventId: number
    eventName: string
    eventType: string
    venue?: string
    city?: string
    country?: string
    matches: NormalizedMatch[]
  }>()

  for (const m of matches) {
    let group = map.get(m.eventId)
    if (!group) {
      group = {
        eventId: m.eventId,
        eventName: m.eventName,
        eventType: m.eventType,
        venue: m.venue,
        city: m.city,
        country: m.country,
        matches: [],
      }
      map.set(m.eventId, group)
    }
    group.matches.push(m)
  }

  return Array.from(map.values())
}

export function groupMatchesByDay(matches: NormalizedMatch[], dateField: 'scheduledDate' | 'endDate' = 'scheduledDate') {
  const map = new Map<string, { label: string; sortKey: string; matches: NormalizedMatch[] }>()
  for (const m of matches) {
    const iso = (dateField === 'endDate' ? m.endDate || m.scheduledDate : m.scheduledDate) || ''
    const d = iso ? new Date(iso) : null
    const key = d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : 'tbd'
    const label = iso ? formatDayHeading(iso) : 'Date TBD'
    let g = map.get(key)
    if (!g) {
      g = { label, sortKey: key, matches: [] }
      map.set(key, g)
    }
    g.matches.push(m)
  }
  return Array.from(map.values())
}
