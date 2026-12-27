import type { ApiResponse, EventDetailData, NormalizedMatch, RankingType, StatusResponse, TourCode, NormalizedEvent } from './types'

const BASE = '/api'

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const err = (await res.json()) as { error?: string }
      if (err.error) msg = err.error
    } catch {
      // Keep default msg
    }
    throw new Error(msg)
  }
  return (await res.json()) as T
}

export const api = {
  getStatus: () => fetchJson<StatusResponse>(`${BASE}/status`),
  getLive: (tour: TourCode, force = false) =>
    fetchJson<ApiResponse<NormalizedMatch[]>>(`${BASE}/live?tour=${tour}${force ? '&force=1' : ''}`),
  getUpcoming: (tour: TourCode, force = false) =>
    fetchJson<ApiResponse<NormalizedMatch[]>>(`${BASE}/upcoming?tour=${tour}${force ? '&force=1' : ''}`),
  getResults: (tour: TourCode, days: number, force = false) =>
    fetchJson<ApiResponse<NormalizedMatch[]>>(`${BASE}/results?tour=${tour}&days=${days}${force ? '&force=1' : ''}`),
  getMatch: (eventId: number, round: number, matchNumber: number) =>
    fetchJson<ApiResponse<NormalizedMatch>>(`${BASE}/match?e=${eventId}&r=${round}&n=${matchNumber}`),
  getEvents: (tour: TourCode, season?: number) =>
    fetchJson<ApiResponse<NormalizedEvent[]>>(`${BASE}/events?tour=${tour}${season ? `&season=${season}` : ''}`),
  getEventDetail: (eventId: number) =>
    fetchJson<ApiResponse<EventDetailData>>(`${BASE}/events/${eventId}`),
  getRankings: (type: RankingType, season?: number) =>
    fetchJson<ApiResponse<import('./types').NormalizedRankingRow[]>>(
      `${BASE}/rankings?type=${type}${season ? `&season=${season}` : ''}`
    ),
  simulateDemoTick: () =>
    fetchJson<{ tick: number }>(`${BASE}/demo/tick`, { method: 'POST' }),
}
