import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Minus, Search, Star, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { api } from '../api'
import type { RankingType } from '../types'
import { formatMoney, getCountryFlag } from '../utils'

interface RankingsViewProps {
  mode?: 'live' | 'demo'
  favoritePlayers: number[]
  onToggleFavoritePlayer: (playerId: number) => void
}

const RANKING_OPTIONS: Array<{ type: RankingType; label: string }> = [
  { type: 'MoneyRankings', label: 'World Money' },
  { type: 'OneYearMoneyRankings', label: '1-Year List' },
  { type: 'ProjectedMoneyRankings', label: 'Projected' },
  { type: 'MoneySeedings', label: 'Seedings' },
  { type: 'WomensRankings', label: "Women's" },
  { type: 'QTRankings', label: 'Q Tour' },
]

export function RankingsView({
  mode = 'demo',
  favoritePlayers,
  onToggleFavoritePlayer,
}: RankingsViewProps) {
  const [rankingType, setRankingType] = useState<RankingType>('MoneyRankings')
  const [search, setSearch] = useState('')

  const query = useQuery({
    queryKey: ['rankings', rankingType],
    queryFn: () => api.getRankings(rankingType),
    staleTime: 30 * 60_000,
  })

  const rows = useMemo(() => {
    const raw = query.data?.data ?? []
    const q = search.trim().toLowerCase()
    if (!q) return raw
    return raw.filter(
      (r) =>
        r.player.name.toLowerCase().includes(q) ||
        r.player.nationality.toLowerCase().includes(q)
    )
  }, [query.data?.data, search])

  const season = query.data?.meta.season
  const activeOption = RANKING_OPTIONS.find((o) => o.type === rankingType)

  return (
    <section aria-labelledby="rankings-page-title">
      <div className="page-head">
        <div>
          <h1 id="rankings-page-title" className="page-title">
            {activeOption?.label || 'Rankings'}
          </h1>
          <p className="page-subtitle">
            {mode === 'demo'
              ? `${season ? `${season}/${season + 1} ` : ''}sample placeholder standings (Demo Mode)`
              : season
              ? `${season}/${season + 1} official snooker.org standings and prize money`
              : 'Official standings and movement'}
          </p>
        </div>

        <div className="search-input-wrap">
          <Search size={15} />
          <input
            id="rankings-search-input"
            type="search"
            className="search-input"
            placeholder="Filter player or country…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter rankings by player or country"
          />
        </div>
      </div>

      <div className="filter-row">
        <div className="chips" role="tablist" aria-label="Ranking type">
          {RANKING_OPTIONS.map((opt) => (
            <button
              key={opt.type}
              id={`rank-tab-${opt.type}`}
              type="button"
              role="tab"
              aria-selected={rankingType === opt.type}
              className={`chip ${rankingType === opt.type ? 'active' : ''}`}
              onClick={() => setRankingType(opt.type)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {query.error && (
        <div className="error-banner" role="alert">
          Unable to load rankings: {(query.error as Error).message}
        </div>
      )}

      {query.isLoading ? (
        <div className="skeleton-card" style={{ height: 320 }} />
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <Trophy size={26} color="var(--text-muted)" />
          <h2 className="empty-title">No players matched</h2>
          <p className="empty-desc">
            Try clearing your search filter or choosing a different ranking list.
          </p>
        </div>
      ) : (
        <div className="table-card">
          <table className="rankings-table">
            <thead>
              <tr>
                <th className="rank-col-pos">Pos</th>
                <th className="hide-sm">Move</th>
                <th>Player</th>
                <th className="right rank-col-earnings">{rankingType === 'QTRankings' ? 'Points' : 'Earnings'}</th>
                <th className="right rank-col-follow">Follow</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isFav = favoritePlayers.includes(row.player.id)
                const deltaNode =
                  typeof row.delta === 'number' ? (
                    row.delta > 0 ? (
                      <span className="rank-delta up" title={`Up from #${row.previousPosition}`}>
                        <ArrowUp size={11} /> {row.delta}
                      </span>
                    ) : row.delta < 0 ? (
                      <span className="rank-delta down" title={`Down from #${row.previousPosition}`}>
                        <ArrowDown size={11} /> {Math.abs(row.delta)}
                      </span>
                    ) : (
                      <span className="rank-delta flat" aria-label="No rank change">
                        <Minus size={11} />
                      </span>
                    )
                  ) : (
                    <span className="rank-delta flat" aria-label="No previous rank">–</span>
                  )

                return (
                  <tr key={`${row.type}-${row.position}-${row.player.id}`}>
                    <td className={`rank-pos ${row.position <= 3 ? 'top' : ''}`}>
                      <div className="rank-pos-num">{row.position}</div>
                      <div className="rank-delta-inline">{deltaNode}</div>
                    </td>
                    <td className="hide-sm">{deltaNode}</td>
                    <td>
                      <div className="rank-player-cell">
                        <span className="rank-flag" aria-hidden="true">{getCountryFlag(row.player.nationality)}</span>
                        <div className="rank-player-meta">
                          <div className="rank-player-name">{row.player.name}</div>
                          {row.player.nationality && (
                            <div className="rank-nat">{row.player.nationality}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="right rank-money">
                      {formatMoney(row.sum, row.currency)}
                    </td>
                    <td className="right">
                      <button
                        type="button"
                        className={`star-btn ${isFav ? 'active' : ''}`}
                        onClick={() => onToggleFavoritePlayer(row.player.id)}
                        aria-label={isFav ? `Unfollow ${row.player.name}` : `Follow ${row.player.name}`}
                      >
                        <Star size={15} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
