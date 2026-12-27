import { ArrowDown, ArrowRight, ArrowUp, Bell, BellRing, Calendar, CalendarClock, History, Minus, Radio } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { LiveSubTab, NormalizedEvent, NormalizedMatch, NormalizedRankingRow, TourCode } from '../types'
import {
  TOUR_LABELS,
  formatDateRange,
  formatMoney,
  formatTimeLocal,
  getCountryFlag,
  getEventPhase,
  getStatusLabel,
  groupMatchesByDay,
  groupMatchesByEvent,
} from '../utils'
import { MatchCard } from './MatchCard'

interface LiveViewProps {
  tour: TourCode
  mode: 'live' | 'demo'
  subTab: LiveSubTab
  onSubTabChange: (tab: LiveSubTab) => void
  liveMatches: NormalizedMatch[]
  upcomingMatches: NormalizedMatch[]
  resultMatches: NormalizedMatch[]
  rankings: NormalizedRankingRow[]
  events: NormalizedEvent[]
  resultDays: number
  onResultDaysChange: (days: number) => void
  isLoading: boolean
  error: Error | null
  favoriteMatches: string[]
  onToggleFavoriteMatch: (key: string) => void
  onSelectMatch: (match: NormalizedMatch) => void
  onOpenEvent: (eventId: number) => void
  onOpenRankings: () => void
}

type StatusFilter = 'all' | 'live' | 'break' | 'upcoming' | 'finished'

function getInitials(name: string): string {
  const parts = name
    .replace(/[^A-Za-z0-9' -]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'TBD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function getShortDayLabel(sortKey: string): { weekday: string; day: string } {
  const d = new Date(`${sortKey}T12:00:00`)
  if (Number.isNaN(d.getTime())) return { weekday: 'DAY', day: '–' }
  return {
    weekday: d.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(),
    day: String(d.getDate()).padStart(2, '0'),
  }
}

export function LiveView({
  tour,
  mode,
  subTab,
  onSubTabChange,
  liveMatches,
  upcomingMatches,
  resultMatches,
  rankings,
  events,
  resultDays,
  onResultDaysChange,
  isLoading,
  error,
  favoriteMatches,
  onToggleFavoriteMatch,
  onSelectMatch,
  onOpenEvent,
  onOpenRankings,
}: LiveViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [selectedDay, setSelectedDay] = useState<string>('all')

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

  const heroMatch = useMemo(() => {
    if (subTab !== 'today' || liveMatches.length === 0) return null
    return (
      liveMatches.find((m) => m.status === 1) ??
      liveMatches.find((m) => m.status === 2) ??
      liveMatches.find((m) => m.status === 0) ??
      liveMatches[0]
    )
  }, [subTab, liveMatches])

  const upcomingDays = useMemo(
    () => groupMatchesByDay(upcomingMatches, 'scheduledDate'),
    [upcomingMatches],
  )

  const activeDay =
    selectedDay === 'all' || upcomingDays.some((d) => d.sortKey === selectedDay)
      ? selectedDay
      : 'all'

  const visibleUpcomingDays =
    activeDay === 'all' ? upcomingDays : upcomingDays.filter((d) => d.sortKey === activeDay)

  const upcomingMilestones = useMemo(
    () => events.filter((e) => getEventPhase(e) !== 'completed').slice(0, 4),
    [events],
  )

  const headingTitle =
    subTab === 'today' ? 'Match Centre' : subTab === 'upcoming' ? 'Match Schedule & Upcoming Fixtures' : 'Recent Results'
  const headingSubtitle =
    subTab === 'today'
      ? mode === 'demo'
        ? `Sample ${TOUR_LABELS[tour]} fixtures across live tables, sessions, and final results`
        : `${TOUR_LABELS[tour]} matches in progress, between sessions, starting soon, or recently finished`
      : subTab === 'upcoming'
      ? `Scheduled ${TOUR_LABELS[tour]} fixtures displayed in your local timezone${mode === 'demo' ? ' (Sample Schedule)' : ''}`
      : `Completed ${TOUR_LABELS[tour]} matches from the past ${resultDays === 0 ? '24 hours' : `${resultDays} ${resultDays === 1 ? 'day' : 'days'}`}`

  const heroLatestFrame =
    heroMatch && heroMatch.frames.length > 0 ? heroMatch.frames[heroMatch.frames.length - 1] : null
  const heroTotalPts = heroLatestFrame ? heroLatestFrame.score1 + heroLatestFrame.score2 : 0
  const heroBarPct =
    heroLatestFrame && heroTotalPts > 0
      ? Math.min(100, Math.max(8, Math.round((heroLatestFrame.score1 / heroTotalPts) * 100)))
      : 50
  const heroCenturies = heroMatch
    ? heroMatch.frames.reduce((acc, f) => acc + (f.isCentury1 ? 1 : 0) + (f.isCentury2 ? 1 : 0), 0)
    : 0
  const heroHighBreak = heroMatch
    ? heroMatch.frames.reduce((max, f) => Math.max(max, f.break1 ?? 0, f.break2 ?? 0), 0)
    : 0

  const topRankings = rankings.slice(0, 5)

  return (
    <section aria-labelledby="scores-page-title" className="scores-section">
      {/* Stitch Featured Hero Match Card */}
      {!isLoading && heroMatch && (
        <article className="hero-card" aria-label={`Featured match: ${heroMatch.player1.name} vs ${heroMatch.player2.name}`}>
          <div className="hero-backdrop" aria-hidden="true">
            <img src="/assets/hero-arena.jpg" alt="" className="hero-backdrop-img" />
            <div className="hero-backdrop-scrim" />
          </div>

          <div className="hero-grid">
            <div className="hero-main">
              <div className="hero-meta-bar">
                <span className={`status-badge hero-status ${heroMatch.status === 1 ? 'live' : heroMatch.status === 2 ? 'break' : heroMatch.status === 3 ? 'finished' : 'upcoming'}`}>
                  {heroMatch.status === 1 && <span className="live-dot" aria-hidden="true" />}
                  {getStatusLabel(heroMatch)}
                  {heroMatch.tableNo ? ` · TABLE ${heroMatch.tableNo}` : ''}
                </span>
                <button
                  type="button"
                  className="hero-event-link"
                  onClick={() => onOpenEvent(heroMatch.eventId)}
                >
                  {heroMatch.eventName} · {heroMatch.roundName}
                </button>
                <span className="hero-meta-sub">
                  {heroMatch.bestOf ? `Best of ${heroMatch.bestOf}` : ''}
                  {heroMatch.bestOf && mode === 'demo' ? ' · ' : ''}
                  {mode === 'demo' ? 'Sample Fixture' : ''}
                </span>
              </div>

              <div className="hero-scoreboard-box">
                <div className="hero-desktop-players">
                  <div className="hero-player-side left">
                    <div className="hero-avatar is-lead" aria-hidden="true">
                      {getInitials(heroMatch.player1.name)}
                    </div>
                    <div className="hero-player-copy">
                      <div className="hero-player-kicker">
                        {getCountryFlag(heroMatch.player1.nationality)}{' '}
                        {heroMatch.player1.nationality || 'Tour Player'}
                      </div>
                      <div className="hero-player-name-lg">{heroMatch.player1.name}</div>
                      {heroLatestFrame && typeof heroLatestFrame.break1 === 'number' && heroLatestFrame.break1 > 0 && (
                        <div className="hero-player-stat">Latest break · {heroLatestFrame.break1}</div>
                      )}
                    </div>
                  </div>

                  <div className="hero-center-score">
                    <div className="hero-score-mono">
                      <span>{heroMatch.status === 0 ? '–' : heroMatch.score1}</span>
                      <span className="hero-score-colon">:</span>
                      <span>{heroMatch.status === 0 ? '–' : heroMatch.score2}</span>
                    </div>
                    <div className="hero-frame-tag">
                      {heroMatch.frames.length > 0 ? `FRAME ${heroMatch.frames.length}` : heroMatch.bestOf ? `BO${heroMatch.bestOf}` : 'SCHEDULED'}
                    </div>
                  </div>

                  <div className="hero-player-side right">
                    <div className="hero-player-copy right">
                      <div className="hero-player-kicker">
                        {heroMatch.player2.nationality || 'Tour Player'}{' '}
                        {getCountryFlag(heroMatch.player2.nationality)}
                      </div>
                      <div className="hero-player-name-lg">{heroMatch.player2.name}</div>
                      {heroLatestFrame && typeof heroLatestFrame.break2 === 'number' && heroLatestFrame.break2 > 0 && (
                        <div className="hero-player-stat muted">Latest break · {heroLatestFrame.break2}</div>
                      )}
                    </div>
                    <div className="hero-avatar" aria-hidden="true">
                      {getInitials(heroMatch.player2.name)}
                    </div>
                  </div>
                </div>

                {/* Compact stacked hero layout on mobile */}
                <div className="hero-mobile-players">
                  <div className="hero-mobile-row">
                    <div className="hero-mobile-player">
                      <div className="hero-avatar sm is-lead" aria-hidden="true">
                        {getInitials(heroMatch.player1.name)}
                      </div>
                      <div className="hero-mobile-copy">
                        <span className="hero-mobile-name">{heroMatch.player1.name}</span>
                        <span className="hero-mobile-sub">
                          {heroLatestFrame && heroLatestFrame.break1 ? `Break ${heroLatestFrame.break1}` : heroMatch.player1.nationality || 'Player 1'}
                        </span>
                      </div>
                    </div>
                    <span className="hero-mobile-score">{heroMatch.status === 0 ? '–' : heroMatch.score1}</span>
                  </div>

                  <div className="hero-mobile-row">
                    <div className="hero-mobile-player">
                      <div className="hero-avatar sm" aria-hidden="true">
                        {getInitials(heroMatch.player2.name)}
                      </div>
                      <div className="hero-mobile-copy">
                        <span className="hero-mobile-name muted">{heroMatch.player2.name}</span>
                        <span className="hero-mobile-sub muted">
                          {heroLatestFrame && heroLatestFrame.break2 ? `Break ${heroLatestFrame.break2}` : heroMatch.player2.nationality || 'Player 2'}
                        </span>
                      </div>
                    </div>
                    <span className="hero-mobile-score muted">{heroMatch.status === 0 ? '–' : heroMatch.score2}</span>
                  </div>

                  <div className="hero-mobile-footer">
                    <span>
                      {heroMatch.frames.length > 0 ? `Frame ${heroMatch.frames.length}` : 'Scheduled'}
                      {heroMatch.bestOf ? ` · Best of ${heroMatch.bestOf}` : ''}
                    </span>
                    {heroLatestFrame && (
                      <span className="hero-mobile-frame-pts">
                        {heroLatestFrame.score1} – {heroLatestFrame.score2}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="hero-telemetry">
              <div className="hero-telemetry-box">
                <div className="hero-telemetry-head">
                  <span className="hero-telemetry-label">
                    {heroLatestFrame ? `FRAME ${heroLatestFrame.frame} POINTS` : 'MATCH SNAPSHOT'}
                  </span>
                  <span className="hero-telemetry-val">
                    {heroLatestFrame ? `${heroLatestFrame.score1} – ${heroLatestFrame.score2}` : heroMatch.bestOf ? `BO${heroMatch.bestOf}` : 'TBD'}
                  </span>
                </div>
                <div className="hero-progress-track" aria-hidden="true">
                  <div className="hero-progress-fill" style={{ width: `${heroBarPct}%` }} />
                </div>
                <div className="hero-telemetry-meta">
                  <span>
                    {heroCenturies > 0 ? `${heroCenturies} ${heroCenturies === 1 ? 'century' : 'centuries'}` : `${heroMatch.frames.length} frames`}
                  </span>
                  <span className="tabular hero-telemetry-highlight">
                    {heroHighBreak > 0 ? `High ${heroHighBreak}` : heroMatch.city || heroMatch.venue || 'Tour'}
                  </span>
                </div>
                <button
                  type="button"
                  className="hero-cta-btn"
                  onClick={() => onSelectMatch(heroMatch)}
                >
                  <span>View Match Details</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Page Header & Segmented Sub-tabs */}
      <div className="page-head">
        <div>
          {subTab === 'upcoming' && (
            <div className="page-kicker">Tournament Calendar</div>
          )}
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

      {subTab === 'upcoming' && upcomingDays.length > 0 && (
        <div className="day-strip-wrap">
          <div className="day-strip" role="tablist" aria-label="Filter fixtures by date">
            <button
              type="button"
              role="tab"
              aria-selected={activeDay === 'all'}
              className={`day-pill ${activeDay === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedDay('all')}
            >
              <span className="day-pill-wk">ALL</span>
              <span className="day-pill-num">{upcomingMatches.length}</span>
            </button>
            {upcomingDays.slice(0, 7).map((d) => {
              const { weekday, day } = getShortDayLabel(d.sortKey)
              return (
                <button
                  key={d.sortKey}
                  type="button"
                  role="tab"
                  aria-selected={activeDay === d.sortKey}
                  className={`day-pill ${activeDay === d.sortKey ? 'active' : ''}`}
                  onClick={() => setSelectedDay(d.sortKey)}
                >
                  <span className="day-pill-wk">{weekday}</span>
                  <span className="day-pill-num">{day}</span>
                  <span className="day-pill-meta">{d.matches.length}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {subTab === 'results' && (
        <div className="filter-row">
          <div className="chips">
            <span className="filter-label">Window:</span>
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
          <span className="tabular filter-meta">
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
        <div className="content-split">
          <div className="content-primary">
            {filteredLive.length === 0 ? (
              <div className="empty-state">
                <Radio size={26} color="var(--text-muted)" aria-hidden="true" />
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
            )}
          </div>

          {topRankings.length > 0 && (
            <aside className="rankings-rail" aria-label="World rankings preview">
              <div className="rail-head">
                <div>
                  <h2 className="rail-title">World Rankings</h2>
                  <p className="rail-subtitle">
                    Top 5 list{mode === 'demo' ? ' (Sample Data)' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  className="rail-link-mobile"
                  onClick={onOpenRankings}
                >
                  Full List →
                </button>
              </div>

              <div className="rail-card">
                <div className="rail-cols">
                  <span>POS</span>
                  <span>PLAYER</span>
                  <span className="right">POINTS</span>
                </div>
                <ul className="rail-list">
                  {topRankings.map((row) => (
                    <li key={row.player.id} className="rail-row">
                      <span className={`rail-pos ${row.position === 1 ? 'top' : ''}`}>
                        {row.position}
                      </span>
                      <div className="rail-player">
                        <span className="rail-player-name">{row.player.name}</span>
                        <span className="rail-player-meta">
                          {row.player.nationality || 'Pro'}{' '}
                          {typeof row.delta === 'number' && row.delta > 0 ? (
                            <span className="rail-delta up">
                              <ArrowUp size={10} aria-hidden="true" /> {row.delta}
                            </span>
                          ) : typeof row.delta === 'number' && row.delta < 0 ? (
                            <span className="rail-delta down">
                              <ArrowDown size={10} aria-hidden="true" /> {Math.abs(row.delta)}
                            </span>
                          ) : (
                            <span className="rail-delta flat">
                              <Minus size={10} aria-hidden="true" />
                            </span>
                          )}
                        </span>
                      </div>
                      <span className="rail-points">{formatMoney(row.sum, row.currency)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className="rail-cta-btn"
                onClick={onOpenRankings}
              >
                <span>View Full Rankings</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </aside>
          )}
        </div>
      ) : subTab === 'upcoming' ? (
        <div className="content-split">
          <div className="content-primary">
            {upcomingMatches.length === 0 ? (
              <div className="empty-state">
                <CalendarClock size={26} color="var(--text-muted)" aria-hidden="true" />
                <h2 className="empty-title">No upcoming matches scheduled</h2>
                <p className="empty-desc">
                  Check the Tournaments tab to explore the rest of the {TOUR_LABELS[tour]} season calendar.
                </p>
              </div>
            ) : (
              visibleUpcomingDays.map((day) => (
                <div key={day.sortKey} className="group-section">
                  <div className="session-header">
                    <h2 className="session-title">{day.label}</h2>
                    <span className="session-count">{day.matches.length} {day.matches.length === 1 ? 'fixture' : 'fixtures'}</span>
                  </div>
                  <div className="fixture-list">
                    {day.matches.map((m) => {
                      const pinned = favoriteMatches.includes(m.key)
                      return (
                        <div key={m.key} className="fixture-row">
                          <div className="fixture-time-badge">
                            <span>{m.scheduledDate ? formatTimeLocal(m.scheduledDate) : 'TBD'}</span>
                          </div>
                          <button
                            type="button"
                            className="fixture-body"
                            onClick={() => onSelectMatch(m)}
                          >
                            <span className="fixture-players">
                              {m.player1.name} <span className="fixture-vs">vs</span> {m.player2.name}
                            </span>
                            <span className="fixture-meta">
                              {m.eventShortName} · {m.roundName}
                              {m.venue ? ` · ${m.venue}` : ''}
                              {m.bestOf ? ` · Best of ${m.bestOf}` : ''}
                            </span>
                          </button>
                          <button
                            type="button"
                            className={`remind-btn ${pinned ? 'active' : ''}`}
                            aria-label={pinned ? `Remove reminder for ${m.player1.name} vs ${m.player2.name}` : `Pin fixture ${m.player1.name} vs ${m.player2.name}`}
                            onClick={() => onToggleFavoriteMatch(m.key)}
                          >
                            {pinned ? <BellRing size={14} aria-hidden="true" /> : <Bell size={14} aria-hidden="true" />}
                            <span>{pinned ? 'Pinned' : 'Remind'}</span>
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {upcomingMilestones.length > 0 && (
            <aside className="rankings-rail" aria-label="Tour milestones">
              <div className="rail-head">
                <div>
                  <h2 className="rail-title">Tour Milestones</h2>
                  <p className="rail-subtitle">
                    {mode === 'demo' ? 'Sample Calendar' : 'Upcoming Events'}
                  </p>
                </div>
              </div>
              <div className="milestones-list">
                {upcomingMilestones.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    className="milestone-card"
                    onClick={() => onOpenEvent(ev.id)}
                  >
                    <div className="milestone-copy">
                      <span className="milestone-name">{ev.shortName || ev.name}</span>
                      <span className="milestone-venue">
                        <Calendar size={12} aria-hidden="true" />
                        <span className="milestone-venue-text">
                          {[ev.venue, ev.city].filter(Boolean).join(' · ') || ev.type}
                        </span>
                      </span>
                    </div>
                    <span className="milestone-date">{formatDateRange(ev.startDate, ev.endDate)}</span>
                  </button>
                ))}
              </div>
            </aside>
          )}
        </div>
      ) : resultMatches.length === 0 ? (
        <div className="empty-state">
          <History size={26} color="var(--text-muted)" aria-hidden="true" />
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
