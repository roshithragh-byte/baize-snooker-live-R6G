import { useQuery } from '@tanstack/react-query'
import { ExternalLink, RefreshCw, Star, X } from 'lucide-react'
import { useEffect } from 'react'
import { api } from '../api'
import type { NormalizedMatch } from '../types'
import { formatDateRange, formatTimeLocal, getCountryFlag, getStatusLabel } from '../utils'

interface MatchDrawerProps {
  match: NormalizedMatch
  mode?: 'live' | 'demo'
  onClose: () => void
  onOpenEvent: (eventId: number) => void
  favoritePlayers: number[]
  onToggleFavoritePlayer: (playerId: number) => void
  isMatchFavorited: boolean
  onToggleFavoriteMatch: (matchKey: string) => void
}

export function MatchDrawer({
  match: initialMatch,
  mode = 'demo',
  onClose,
  onOpenEvent,
  favoritePlayers,
  onToggleFavoritePlayer,
  isMatchFavorited,
  onToggleFavoriteMatch,
}: MatchDrawerProps) {
  // Fresh single-match query (e=&r=&n=)
  const { data, isFetching, refetch } = useQuery({
    queryKey: ['match-detail', initialMatch.eventId, initialMatch.round, initialMatch.matchNumber],
    queryFn: () => api.getMatch(initialMatch.eventId, initialMatch.round, initialMatch.matchNumber),
    refetchInterval: initialMatch.status === 1 ? 35_000 : false,
    retry: 1,
  })

  const match = data?.data ?? initialMatch

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const statusClass =
    match.status === 1
      ? 'live'
      : match.status === 2
      ? 'break'
      : match.status === 3
      ? 'finished'
      : 'upcoming'

  const p1Fav = match.player1.id > 0 && favoritePlayers.includes(match.player1.id)
  const p2Fav = match.player2.id > 0 && favoritePlayers.includes(match.player2.id)

  const highest1 = match.frames.reduce((max, f) => Math.max(max, f.break1 ?? 0), 0)
  const highest2 = match.frames.reduce((max, f) => Math.max(max, f.break2 ?? 0), 0)
  const centuries1 = match.frames.filter((f) => f.isCentury1).length
  const centuries2 = match.frames.filter((f) => f.isCentury2).length

  return (
    <div
      id="match-drawer-backdrop"
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${match.player1.name} vs ${match.player2.name}`}
    >
      <aside className="drawer-panel">
        <div className="drawer-head">
          <div className="drawer-head-meta">
            <button
              type="button"
              className="drawer-event-btn"
              onClick={() => {
                onClose()
                onOpenEvent(match.eventId)
              }}
            >
              {match.eventName} →
            </button>
            <div className="drawer-round">
              {match.roundName}
              {match.bestOf ? ` · Best of ${match.bestOf}` : ''}
              {match.tableNo ? ` · Table ${match.tableNo}` : ''}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className={`icon-btn ${isMatchFavorited ? 'active' : ''}`}
              style={isMatchFavorited ? { color: 'var(--gold-400)', borderColor: 'rgba(229,184,91,0.35)' } : undefined}
              onClick={() => onToggleFavoriteMatch(match.key)}
              aria-label="Pin match"
              title="Pin match"
            >
              <Star size={15} fill={isMatchFavorited ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className={`icon-btn ${isFetching ? 'spinning' : ''}`}
              onClick={() => refetch()}
              aria-label="Refresh match"
              title="Refresh match"
            >
              <RefreshCw size={14} />
            </button>
            <button
              id="btn-close-drawer"
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close match details"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          <div className="hero-scoreboard">
            <div className="hero-player">
              <span style={{ fontSize: 22 }} aria-hidden="true">
                {getCountryFlag(match.player1.nationality) || 'Cue'}
              </span>
              <div className="hero-player-name">{match.player1.name}</div>
              {match.player1.nationality && (
                <div className="hero-player-nat">{match.player1.nationality}</div>
              )}
              {match.player1.id > 0 && (
                <button
                  type="button"
                  className={`hero-fav-btn ${p1Fav ? 'active' : ''}`}
                  onClick={() => onToggleFavoritePlayer(match.player1.id)}
                >
                  <Star size={11} fill={p1Fav ? 'currentColor' : 'none'} />
                  {p1Fav ? 'Following' : 'Follow'}
                </button>
              )}
            </div>

            <div className="hero-score-center">
              <span className={`status-badge ${statusClass}`}>
                {match.status === 1 && <span className="live-dot" aria-hidden="true" />}
                {getStatusLabel(match)}
              </span>

              <div className="hero-score-digits">
                <span style={{ color: match.score1 >= match.score2 && match.status > 0 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {match.status === 0 ? '–' : match.score1}
                </span>
                <span className="hero-score-sep">:</span>
                <span style={{ color: match.score2 >= match.score1 && match.status > 0 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {match.status === 0 ? '–' : match.score2}
                </span>
              </div>

              {match.distance && (
                <div className="hero-best-of">First to {match.distance}</div>
              )}
            </div>

            <div className="hero-player">
              <span style={{ fontSize: 22 }} aria-hidden="true">
                {getCountryFlag(match.player2.nationality) || 'Cue'}
              </span>
              <div className="hero-player-name">{match.player2.name}</div>
              {match.player2.nationality && (
                <div className="hero-player-nat">{match.player2.nationality}</div>
              )}
              {match.player2.id > 0 && (
                <button
                  type="button"
                  className={`hero-fav-btn ${p2Fav ? 'active' : ''}`}
                  onClick={() => onToggleFavoritePlayer(match.player2.id)}
                >
                  <Star size={11} fill={p2Fav ? 'currentColor' : 'none'} />
                  {p2Fav ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          </div>

          {match.note && <div className="drawer-note">{match.note}</div>}

          <div className="info-grid">
            <div className="info-tile">
              <div className="info-label">Schedule</div>
              <div className="info-value tabular">
                {match.scheduledDate
                  ? `${formatDateRange(match.scheduledDate)} · ${formatTimeLocal(match.scheduledDate)}${match.estimated ? ' (est.)' : ''}`
                  : 'To be confirmed'}
              </div>
            </div>
            <div className="info-tile">
              <div className="info-label">Venue</div>
              <div className="info-value">
                {[match.venue, match.city].filter(Boolean).join(', ') || 'TBD'}
              </div>
            </div>
            {(highest1 > 0 || highest2 > 0) && (
              <>
                <div className="info-tile">
                  <div className="info-label">High Break · {match.player1.shortName}</div>
                  <div className="info-value tabular" style={highest1 >= 100 ? { color: 'var(--gold-400)' } : undefined}>
                    {highest1 > 0 ? highest1 : '–'}
                    {centuries1 > 0 ? ` (${centuries1}× 100+)` : ''}
                  </div>
                </div>
                <div className="info-tile">
                  <div className="info-label">High Break · {match.player2.shortName}</div>
                  <div className="info-value tabular" style={highest2 >= 100 ? { color: 'var(--gold-400)' } : undefined}>
                    {highest2 > 0 ? highest2 : '–'}
                    {centuries2 > 0 ? ` (${centuries2}× 100+)` : ''}
                  </div>
                </div>
              </>
            )}
          </div>

          <div>
            <h3 className="section-heading">
              <span>Frame-by-Frame</span>
              <span className="tabular" style={{ fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
                {match.frames.length} {match.frames.length === 1 ? 'frame' : 'frames'}
              </span>
            </h3>

            {match.frames.length > 0 ? (
              <div className="frames-list">
                {match.frames.map((f) => (
                  <div key={f.frame} className="frame-row">
                    <div className="frame-side left">
                      {typeof f.break1 === 'number' && f.break1 >= 50 && (
                        <span className={`frame-break ${f.isCentury1 ? 'century' : ''}`}>
                          {f.break1}
                        </span>
                      )}
                      <span className={`frame-points ${f.winner === 1 ? 'won' : ''}`}>
                        {f.score1}
                      </span>
                    </div>

                    <div className="frame-num">F{f.frame}</div>

                    <div className="frame-side right">
                      <span className={`frame-points ${f.winner === 2 ? 'won' : ''}`}>
                        {f.score2}
                      </span>
                      {typeof f.break2 === 'number' && f.break2 >= 50 && (
                        <span className={`frame-break ${f.isCentury2 ? 'century' : ''}`}>
                          {f.break2}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '26px 18px' }}>
                <div className="empty-desc">
                  {match.frameScoresRaw
                    ? match.frameScoresRaw
                    : 'Frame-by-frame scores are not yet available for this match.'}
                </div>
              </div>
            )}
          </div>

          {match.liveUrl && (
            <a
              href={match.liveUrl}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13 }}
            >
              Open official live link <ExternalLink size={13} />
            </a>
          )}

          <div className="drawer-attribution">
            {mode === 'demo'
              ? 'Sample fixture frame feed (Demo Mode) · Attribution: snooker.org'
              : 'Near-live frame score feed · Data provided by snooker.org'}
          </div>
        </div>
      </aside>
    </div>
  )
}
