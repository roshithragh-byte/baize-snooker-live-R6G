import { CalendarClock, History, Radio } from 'lucide-react'
import { useState } from 'react'
import type { LiveSubTab, NormalizedMatch, TourCode } from '../types'
import { TOUR_LABELS, groupMatchesByDay, groupMatchesByEvent } from '../utils'
import { MatchCard } from './MatchCard'

interface LiveViewProps {
  tour: TourCode
  subTab: LiveSubTab
  onSubTabChange: (tab: LiveSubTab) => void
  liveMatches: NormalizedMatch[]
  upcomingMatches: NormalizedMatch[]
  resultMatches: NormalizedMatch[]
  resultDays: number
  onResultDaysChange: (days: number) => void
  isLoading: boolean
  error: Error | null
  favoriteMatches: string[]
  onToggleFavoriteMatch: (key: string) => void
  onSelectMatch: (match: NormalizedMatch) => void
  onOpenEvent: (eventId: number) => void
}

type StatusFilter = 'all' | 'live' | 'break' | 'upcoming' | 'finished'

export function LiveView({
  tour,
  subTab,
  onSubTabChange,
  liveMatches,
  upcomingMatches,
  resultMatches,
  resultDays,
  onResultDaysChange,
  isLoading,
  error,
  favoriteMatches,
  onToggleFavoriteMatch,
  onSelectMatch,
  onOpenEvent,
}: LiveViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const counts = {
    all: liveMatches.length,
    live: liveMatches.filter((m) => m.status === 1).length,
    break: liveMatches.filter((m) => m.status === 2).length,
    upcoming: liveMatches.filter((m) => m.status === 0).length,
    finished: liveMatches.filter((m) => m.status === 3).length,
  }

  const filteredLive =
    statusFilter === 'all'
      ? liveMatches
      : liveMatches.filter((m) => {
          if (statusFilter === 'live') return m.status === 1
          if (statusFilter === 'break') return m.status === 2
          if (statusFilter === 'upcoming') return m.status === 0
          return m.status === 3
        })

  const headingTitle =
    subTab === 'today' ? 'Live & Today' : subTab === 'upcoming' ? 'Upcoming Matches' : 'Recent Results'
  const headingSubtitle =
    subTab === 'today'
      ? `${TOUR_LABELS[tour]} matches in progress, between sessions, starting soon, or recently finished`
      : subTab === 'upcoming'
      ? `Scheduled ${TOUR_LABELS[tour]} fixtures displayed in your local timezone`
      : `Completed ${TOUR_LABELS[tour]} matches from the past ${resultDays === 0 ? '24 hours' : `${resultDays} ${resultDays === 1 ? 'day' : 'days'}`}`

  return (
    <section aria-labelledby="scores-page-title">
      <div className="page-head">
        <div>
          <h1 id="scores-page-title" className="page-title">
            {headingTitle}
          </h1>
          <p className="page-subtitle">{headingSubtitle}</p>
        </div>

        <div className="segmented" role="tablist" aria-label="Score feed view">
          <button
            id="subtab-today"
            type="button"
            role="tab"
            aria-selected={subTab === 'today'}
            className={`seg-btn ${subTab === 'today' ? 'active' : ''}`}
            onClick={() => onSubTabChange('today')}
          >
            Live &amp; Today
          </button>
          <button
            id="subtab-upcoming"
            type="button"
            role="tab"
            aria-selected={subTab === 'upcoming'}
            className={`seg-btn ${subTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => onSubTabChange('upcoming')}
          >
            Upcoming
          </button>
          <button
            id="subtab-results"
            type="button"
            role="tab"
            aria-selected={subTab === 'results'}
            className={`seg-btn ${subTab === 'results' ? 'active' : ''}`}
            onClick={() => onSubTabChange('results')}
          >
            Results
          </button>
        </div>
      </div>

      {subTab === 'today' && (
        <div className="filter-row">
          <div className="chips" role="group" aria-label="Filter matches by status">
            {([
              ['all', 'All'],
              ['live', 'Live'],
              ['break', 'On Break'],
              ['upcoming', 'Starting Soon'],
              ['finished', 'Finished'],
            ] as Array<[StatusFilter, string]>).map(([key, label]) => (
              <button
                key={key}
                id={`filter-chip-${key}`}
                type="button"
                className={`chip ${statusFilter === key ? 'active' : ''}`}
                onClick={() => setStatusFilter(key)}
              >
                <span>{label}</span>
                <span className="chip-count">{counts[key]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {subTab === 'results' && (
        <div className="filter-row">
          <div className="chips">
            <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Window:</span>
            <select
              id="results-days-select"
              className="days-select"
              aria-label="Results time window"
              value={resultDays}
              onChange={(e) => onResultDaysChange(Number(e.target.value))}
            >
              <option value={0}>Today</option>
              <option value={1}>Last 24 hours</option>
              <option value={2}>Last 2 days</option>
              <option value={3}>Last 3 days</option>
              <option value={7}>Last 7 days</option>
            </select>
          </div>
          <span className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {resultMatches.length} {resultMatches.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      )}

      {error && (
        <div className="error-banner" role="alert">
          Unable to load match feed: {error.message}
        </div>
      )}

      {isLoading ? (
        <div className="skeleton-grid" aria-busy="true" aria-label="Loading matches">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : subTab === 'today' ? (
        filteredLive.length === 0 ? (
          <div className="empty-state">
            <Radio size={26} color="var(--text-muted)" />
            <h2 className="empty-title">No matches in this filter</h2>
            <p className="empty-desc">
              {statusFilter !== 'all'
                ? 'Try switching back to All matches, or check Upcoming fixtures for the next session.'
                : `No active ${TOUR_LABELS[tour]} matches in the current ±147 minute window.`}
            </p>
          </div>
        ) : (
          groupMatchesByEvent(filteredLive).map((group) => (
            <div key={group.eventId} className="group-section">
              <div className="group-header">
                <button
                  type="button"
                  className="group-title-btn"
                  onClick={() => onOpenEvent(group.eventId)}
                >
                  <span>{group.eventName}</span>
                </button>
                <div className="group-meta">
                  {[group.city, group.country].filter(Boolean).join(', ')}
                </div>
              </div>
              <div className="match-grid">
                {group.matches.map((m) => (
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
          ))
        )
      ) : subTab === 'upcoming' ? (
        upcomingMatches.length === 0 ? (
          <div className="empty-state">
            <CalendarClock size={26} color="var(--text-muted)" />
            <h2 className="empty-title">No upcoming matches scheduled</h2>
            <p className="empty-desc">
              Check the Tournaments tab to explore the rest of the {TOUR_LABELS[tour]} season calendar.
            </p>
          </div>
        ) : (
          groupMatchesByDay(upcomingMatches, 'scheduledDate').map((day) => (
            <div key={day.sortKey} className="group-section">
              <h2 className="day-heading">{day.label}</h2>
              <div className="match-grid">
                {day.matches.map((m) => (
                  <MatchCard
                    key={m.key}
                    match={m}
                    isFavorited={favoriteMatches.includes(m.key)}
                    onToggleFavorite={onToggleFavoriteMatch}
                    onSelect={onSelectMatch}
                    showEventName
                  />
                ))}
              </div>
            </div>
          ))
        )
      ) : resultMatches.length === 0 ? (
        <div className="empty-state">
          <History size={26} color="var(--text-muted)" />
          <h2 className="empty-title">No completed matches found</h2>
          <p className="empty-desc">
            Try widening the time window to 3 or 7 days to view recent {TOUR_LABELS[tour]} results.
          </p>
        </div>
      ) : (
        groupMatchesByDay(resultMatches, 'endDate').map((day) => (
          <div key={day.sortKey} className="group-section">
            <h2 className="day-heading">{day.label}</h2>
            <div className="match-grid">
              {day.matches.map((m) => (
                <MatchCard
                  key={m.key}
                  match={m}
                  isFavorited={favoriteMatches.includes(m.key)}
                  onToggleFavorite={onToggleFavoriteMatch}
                  onSelect={onSelectMatch}
                  showEventName
                />
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  )
}
