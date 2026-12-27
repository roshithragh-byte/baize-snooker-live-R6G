import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Calendar, MapPin, Trophy } from 'lucide-react'
import { useState } from 'react'
import { api } from '../api'
import type { NormalizedEvent, NormalizedMatch, TourCode } from '../types'
import { TOUR_LABELS, formatDateRange, formatMoney, getEventPhase } from '../utils'
import { MatchCard } from './MatchCard'

interface TournamentsViewProps {
  tour: TourCode
  selectedEventId: number | null
  onSelectEvent: (eventId: number | null) => void
  favoriteMatches: string[]
  onToggleFavoriteMatch: (key: string) => void
  onSelectMatch: (match: NormalizedMatch) => void
}

export function TournamentsView({
  tour,
  selectedEventId,
  onSelectEvent,
  favoriteMatches,
  onToggleFavoriteMatch,
  onSelectMatch,
}: TournamentsViewProps) {
  const [selectedRound, setSelectedRound] = useState<number | 'all'>('all')

  const eventsQuery = useQuery({
    queryKey: ['events', tour],
    queryFn: () => api.getEvents(tour),
    staleTime: 10 * 60_000,
  })

  const detailQuery = useQuery({
    queryKey: ['event-detail', selectedEventId],
    queryFn: () => api.getEventDetail(selectedEventId!),
    enabled: selectedEventId !== null,
    staleTime: 60_000,
  })

  if (selectedEventId !== null) {
    const detail = detailQuery.data?.data
    const ev = detail?.event
    const rounds = detail?.rounds ?? []
    const allMatches = detail?.matches ?? []
    const visibleMatches =
      selectedRound === 'all' ? allMatches : allMatches.filter((m) => m.round === selectedRound)

    return (
      <section aria-labelledby="event-detail-title">
        <button
          id="btn-back-tournaments"
          type="button"
          className="back-btn"
          onClick={() => {
            setSelectedRound('all')
            onSelectEvent(null)
          }}
        >
          <ArrowLeft size={14} />
          Back to calendar
        </button>

        {detailQuery.isLoading ? (
          <div className="skeleton-grid">
            <div className="skeleton-card" style={{ gridColumn: '1 / -1', height: 120 }} />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        ) : detailQuery.error ? (
          <div className="error-banner" role="alert">
            Unable to load tournament draw: {(detailQuery.error as Error).message}
          </div>
        ) : (
          <>
            <div className="event-hero">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className={`event-type-tag ${ev?.type === 'Invitational' || ev?.note?.includes('Triple Crown') ? 'gold' : ''}`}>
                  {ev?.type || 'Tournament'}
                </span>
                {ev && getEventPhase(ev) === 'live' && (
                  <span className="status-badge live">
                    <span className="live-dot" aria-hidden="true" />
                    In progress
                  </span>
                )}
              </div>

              <h1 id="event-detail-title" className="event-hero-title">
                {ev?.name || `Event #${selectedEventId}`}
              </h1>

              <div className="event-meta-row">
                {ev?.startDate && (
                  <span className="event-meta-item">
                    <Calendar size={14} />
                    {formatDateRange(ev.startDate, ev.endDate)}
                  </span>
                )}
                {(ev?.venue || ev?.city) && (
                  <span className="event-meta-item">
                    <MapPin size={14} />
                    {[ev.venue, ev.city, ev.country].filter(Boolean).join(', ')}
                  </span>
                )}
                {ev?.defendingChampionName && (
                  <span className="event-meta-item">
                    <Trophy size={14} color="var(--gold-400)" />
                    Defending: {ev.defendingChampionName}
                  </span>
                )}
              </div>

              {ev?.note && (
                <p style={{ margin: '10px 0 0', fontSize: 13, color: 'var(--gold-400)' }}>
                  {ev.note}
                </p>
              )}
            </div>

            {rounds.length > 0 && (
              <div className="filter-row">
                <div className="chips" role="group" aria-label="Filter by round">
                  <button
                    type="button"
                    className={`chip ${selectedRound === 'all' ? 'active' : ''}`}
                    onClick={() => setSelectedRound('all')}
                  >
                    <span>All Rounds</span>
                    <span className="chip-count">{allMatches.length}</span>
                  </button>
                  {rounds.map((r) => {
                    const count = allMatches.filter((m) => m.round === r.round).length
                    if (count === 0) return null
                    return (
                      <button
                        key={r.round}
                        type="button"
                        className={`chip ${selectedRound === r.round ? 'active' : ''}`}
                        onClick={() => setSelectedRound(r.round)}
                      >
                        <span>{r.name}</span>
                        <span className="chip-count">{count}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {visibleMatches.length === 0 ? (
              <div className="empty-state">
                <Calendar size={26} color="var(--text-muted)" />
                <h2 className="empty-title">Draw not yet published</h2>
                <p className="empty-desc">
                  Matches for this tournament will appear here as soon as snooker.org publishes the schedule.
                </p>
              </div>
            ) : (
              rounds
                .filter((r) => selectedRound === 'all' || r.round === selectedRound)
                .map((r) => {
                  const roundMatches = visibleMatches.filter((m) => m.round === r.round)
                  if (roundMatches.length === 0) return null
                  return (
                    <div key={r.round} className="group-section">
                      <div className="group-header">
                        <div className="group-title-btn" style={{ cursor: 'default' }}>
                          {r.name}
                          {r.bestOf && (
                            <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-muted)' }}>
                              Best of {r.bestOf}
                            </span>
                          )}
                        </div>
                        {r.money && (
                          <span className="group-meta tabular">
                            {formatMoney(r.money, r.currency)}
                          </span>
                        )}
                      </div>
                      <div className="match-grid">
                        {roundMatches.map((m) => (
                          <MatchCard
                            key={m.key}
                            match={m}
                            isFavorited={favoriteMatches.includes(m.key)}
                            onToggleFavorite={onToggleFavoriteMatch}
                            onSelect={onSelectMatch}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })
            )}
          </>
        )}
      </section>
    )
  }

  const events = eventsQuery.data?.data ?? []
  const season = eventsQuery.data?.meta.season
  const liveEvents = events.filter((e) => getEventPhase(e) === 'live')
  const upcomingEvents = events.filter((e) => getEventPhase(e) === 'upcoming')
  const completedEvents = events.filter((e) => getEventPhase(e) === 'completed').reverse()

  const renderEventCard = (ev: NormalizedEvent) => {
    const phase = getEventPhase(ev)
    const isMajor = ev.note?.includes('Triple Crown') || ev.type === 'Invitational'
    return (
      <button
        key={ev.id}
        id={`event-card-${ev.id}`}
        type="button"
        className="event-card"
        onClick={() => {
          setSelectedRound('all')
          onSelectEvent(ev.id)
        }}
      >
        <div className="event-card-top">
          <span className={`event-type-tag ${isMajor ? 'gold' : ''}`}>
            {ev.note?.includes('Triple Crown') ? 'Triple Crown' : ev.type}
          </span>
          {phase === 'live' ? (
            <span className="status-badge live">
              <span className="live-dot" aria-hidden="true" />
              LIVE
            </span>
          ) : phase === 'upcoming' ? (
            <span className="status-badge upcoming">Upcoming</span>
          ) : (
            <span className="status-badge finished">Completed</span>
          )}
        </div>

        <h3 className="event-name">{ev.name}</h3>

        <div className="event-meta-row">
          <span className="event-meta-item">
            <Calendar size={13} />
            {formatDateRange(ev.startDate, ev.endDate)}
          </span>
          {(ev.city || ev.country) && (
            <span className="event-meta-item">
              <MapPin size={13} />
              {[ev.city, ev.country].filter(Boolean).join(', ')}
            </span>
          )}
        </div>

        <div className="event-card-foot">
          <span>
            {ev.defendingChampionName ? `Defending: ${ev.defendingChampionName}` : ev.venue || ev.sponsor || ''}
          </span>
          <span style={{ color: 'var(--baize-400)', fontWeight: 600 }}>View draw →</span>
        </div>
      </button>
    )
  }

  return (
    <section aria-labelledby="tournaments-page-title">
      <div className="page-head">
        <div>
          <h1 id="tournaments-page-title" className="page-title">
            {TOUR_LABELS[tour]} Calendar
          </h1>
          <p className="page-subtitle">
            {season ? `${season}/${season + 1} season events, venues, and round-by-round draws` : 'Season events and tournament draws'}
          </p>
        </div>
      </div>

      {eventsQuery.error && (
        <div className="error-banner" role="alert">
          Unable to load calendar: {(eventsQuery.error as Error).message}
        </div>
      )}

      {eventsQuery.isLoading ? (
        <div className="skeleton-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <Calendar size={26} color="var(--text-muted)" />
          <h2 className="empty-title">No events found</h2>
          <p className="empty-desc">
            No {TOUR_LABELS[tour]} tournaments returned for the current season.
          </p>
        </div>
      ) : (
        <>
          {liveEvents.length > 0 && (
            <div className="group-section">
              <h2 className="day-heading">Active Now</h2>
              <div className="event-grid">{liveEvents.map(renderEventCard)}</div>
            </div>
          )}

          {upcomingEvents.length > 0 && (
            <div className="group-section">
              <h2 className="day-heading">Upcoming</h2>
              <div className="event-grid">{upcomingEvents.map(renderEventCard)}</div>
            </div>
          )}

          {completedEvents.length > 0 && (
            <div className="group-section">
              <h2 className="day-heading">Completed</h2>
              <div className="event-grid">{completedEvents.map(renderEventCard)}</div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
