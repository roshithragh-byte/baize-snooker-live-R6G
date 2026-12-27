import { Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { NormalizedMatch } from '../types'
import { getCountryFlag, getStatusLabel } from '../utils'

interface MatchCardProps {
  match: NormalizedMatch
  isFavorited: boolean
  onToggleFavorite: (matchKey: string) => void
  onSelect: (match: NormalizedMatch) => void
  showEventName?: boolean
}

export function MatchCard({
  match,
  isFavorited,
  onToggleFavorite,
  onSelect,
  showEventName = false,
}: MatchCardProps) {
  const prevScoreRef = useRef(`${match.score1}-${match.score2}`)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const current = `${match.score1}-${match.score2}`
    if (prevScoreRef.current !== current) {
      prevScoreRef.current = current
      setFlash(true)
      const timer = setTimeout(() => setFlash(false), 1450)
      return () => clearTimeout(timer)
    }
  }, [match.score1, match.score2])

  const statusClass =
    match.status === 1
      ? 'live'
      : match.status === 2
      ? 'break'
      : match.status === 3
      ? 'finished'
      : 'upcoming'

  const p1Won = match.status === 3 && (match.winnerId === match.player1.id || match.score1 > match.score2)
  const p2Won = match.status === 3 && (match.winnerId === match.player2.id || match.score2 > match.score1)
  const p1Leading = (match.status === 1 || match.status === 2) && match.score1 > match.score2
  const p2Leading = (match.status === 1 || match.status === 2) && match.score2 > match.score1

  const centuries = match.frames.reduce((count, f) => count + (f.isCentury1 ? 1 : 0) + (f.isCentury2 ? 1 : 0), 0)
  const highBreak = match.frames.reduce((max, f) => {
    const b1 = f.break1 ?? 0
    const b2 = f.break2 ?? 0
    return Math.max(max, b1, b2)
  }, 0)

  const hideScore = match.status === 0
  const actionCue = match.status === 1 || match.status === 2 ? 'Details →' : match.status === 0 ? 'Preview →' : 'Stats →'

  return (
    <article
      id={`match-card-${match.key.replace(/:/g, '-')}`}
      className={`match-card ${match.status === 1 ? 'is-live' : ''} ${flash ? 'score-updated' : ''}`}
      onClick={() => onSelect(match)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(match)
        }
      }}
      aria-label={`${match.player1.name} vs ${match.player2.name}, ${match.roundName}`}
    >
      <div className="match-card-top">
        <div className="match-round-meta">
          <span className="match-round-name">
            {showEventName ? `${match.eventShortName} · ${match.roundName}` : match.roundName}
          </span>
          {match.bestOf && <span className="meta-chip">BO{match.bestOf}</span>}
          {match.tableNo && <span className="meta-chip">Table {match.tableNo}</span>}
        </div>

        <span className={`status-badge ${statusClass}`}>
          {match.status === 1 && <span className="live-dot" aria-hidden="true" />}
          {getStatusLabel(match)}
        </span>
      </div>

      <div className="scoreboard">
        <div className={`player-row ${p1Won ? 'winner' : p1Leading ? 'leading' : ''}`}>
          <div className="player-info">
            <span className="player-state-dot" aria-hidden="true" />
            <span className="player-flag" aria-hidden="true">
              {getCountryFlag(match.player1.nationality)}
            </span>
            <span className="player-name">{match.player1.name}</span>
          </div>
          <span className={`player-score ${hideScore ? 'muted' : ''}`}>
            {match.walkover1 ? 'WO' : hideScore ? '–' : match.score1}
          </span>
        </div>

        <div className={`player-row ${p2Won ? 'winner' : p2Leading ? 'leading' : ''}`}>
          <div className="player-info">
            <span className="player-state-dot" aria-hidden="true" />
            <span className="player-flag" aria-hidden="true">
              {getCountryFlag(match.player2.nationality)}
            </span>
            <span className="player-name">{match.player2.name}</span>
          </div>
          <span className={`player-score ${hideScore ? 'muted' : ''}`}>
            {match.walkover2 ? 'WO' : hideScore ? '–' : match.score2}
          </span>
        </div>
      </div>

      <div className="match-card-foot">
        <div className="foot-highlights">
          {centuries > 0 ? (
            <span className="century-tag">
              {centuries} {centuries === 1 ? 'century' : 'centuries'} · High {highBreak}
            </span>
          ) : highBreak >= 50 ? (
            <span>High break {highBreak}</span>
          ) : match.note ? (
            <span>{match.note}</span>
          ) : match.sessions ? (
            <span>{match.sessions}</span>
          ) : match.frames.length > 0 ? (
            <span className="tabular">{match.frames.length} frames played</span>
          ) : (
            <span>{match.city || match.venue || 'Scheduled'}</span>
          )}
        </div>

        <div className="foot-actions">
          <span className="foot-cue" aria-hidden="true">{actionCue}</span>
          <button
            type="button"
            className={`star-btn ${isFavorited ? 'active' : ''}`}
            aria-label={isFavorited ? 'Remove match from favorites' : 'Pin match to favorites'}
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite(match.key)
            }}
          >
            <Star size={15} fill={isFavorited ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  )
}
