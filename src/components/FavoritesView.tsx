import { Star, X } from 'lucide-react'
import type { NormalizedMatch, NormalizedRankingRow } from '../types'
import { MatchCard } from './MatchCard'

interface FavoritesViewProps {
  allMatches: NormalizedMatch[]
  rankings: NormalizedRankingRow[]
  favoritePlayers: number[]
  favoriteMatches: string[]
  onToggleFavoritePlayer: (playerId: number) => void
  onToggleFavoriteMatch: (matchKey: string) => void
  onSelectMatch: (match: NormalizedMatch) => void
  onBrowseRankings: () => void
}

export function FavoritesView({
  allMatches,
  rankings,
  favoritePlayers,
  favoriteMatches,
  onToggleFavoritePlayer,
  onToggleFavoriteMatch,
  onSelectMatch,
  onBrowseRankings,
}: FavoritesViewProps) {
  const seenKeys = new Set<string>()
  const followedMatches: NormalizedMatch[] = []

  for (const m of allMatches) {
    if (seenKeys.has(m.key)) continue
    const isPinned = favoriteMatches.includes(m.key)
    const hasFavPlayer =
      favoritePlayers.includes(m.player1.id) || favoritePlayers.includes(m.player2.id)
    if (isPinned || hasFavPlayer) {
      seenKeys.add(m.key)
      followedMatches.push(m)
    }
  }

  followedMatches.sort((a, b) => {
    const order = (s: number) => (s === 1 ? 0 : s === 2 ? 1 : s === 0 ? 2 : 3)
    return order(a.status) - order(b.status)
  })

  const resolvePlayerName = (id: number): string => {
    const fromRank = rankings.find((r) => r.player.id === id)
    if (fromRank) return fromRank.player.name
    for (const m of allMatches) {
      if (m.player1.id === id) return m.player1.name
      if (m.player2.id === id) return m.player2.name
    }
    return `Player #${id}`
  }

  return (
    <section aria-labelledby="favorites-page-title">
      <div className="page-head">
        <div>
          <h1 id="favorites-page-title" className="page-title">
            Following
          </h1>
          <p className="page-subtitle">
            Your pinned matches and followed players, saved locally in this browser
          </p>
        </div>
      </div>

      <div className="group-section">
        <h2 className="day-heading">Followed Players ({favoritePlayers.length})</h2>
        {favoritePlayers.length === 0 ? (
          <div className="empty-state" style={{ padding: '26px 20px' }}>
            <p className="empty-desc">
              Tap the star next to any player in Rankings or inside a Match Detail drawer to follow their fixtures here.
            </p>
            <button
              type="button"
              className="chip active"
              style={{ marginTop: 14 }}
              onClick={onBrowseRankings}
            >
              Browse Rankings
            </button>
          </div>
        ) : (
          <div className="chips">
            {favoritePlayers.map((pid) => (
              <button
                key={pid}
                type="button"
                className="chip active"
                onClick={() => onToggleFavoritePlayer(pid)}
                title="Click to unfollow"
              >
                <Star size={12} fill="currentColor" />
                <span>{resolvePlayerName(pid)}</span>
                <X size={12} opacity={0.7} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="group-section">
        <h2 className="day-heading">Matches ({followedMatches.length})</h2>
        {followedMatches.length === 0 ? (
          <div className="empty-state">
            <Star size={26} color="var(--text-muted)" />
            <h2 className="empty-title">No followed matches yet</h2>
            <p className="empty-desc">
              Pin a match or follow players from the live feed, calendar, or rankings to keep tabs on them in one place.
            </p>
          </div>
        ) : (
          <div className="match-grid">
            {followedMatches.map((m) => (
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
        )}
      </div>
    </section>
  )
}
