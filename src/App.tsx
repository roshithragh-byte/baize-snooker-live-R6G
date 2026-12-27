import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Zap } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import { BottomNav } from './components/BottomNav'
import { FavoritesView } from './components/FavoritesView'
import { Header } from './components/Header'
import { LiveView } from './components/LiveView'
import { MatchDrawer } from './components/MatchDrawer'
import { RankingsView } from './components/RankingsView'
import { TournamentsView } from './components/TournamentsView'
import {
  loadFavoriteMatches,
  loadFavoritePlayers,
  saveFavoriteMatches,
  saveFavoritePlayers,
} from './storage'
import type { LiveSubTab, MainTab, NormalizedMatch, TourCode } from './types'
import { formatRelativeTime } from './utils'

export default function App() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<MainTab>('live')
  const [liveSubTab, setLiveSubTab] = useState<LiveSubTab>('today')
  const [tour, setTour] = useState<TourCode>('main')
  const [resultDays, setResultDays] = useState<number>(2)
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null)
  const [selectedMatch, setSelectedMatch] = useState<NormalizedMatch | null>(null)
  const [favoritePlayers, setFavoritePlayers] = useState<number[]>(() => loadFavoritePlayers())
  const [favoriteMatches, setFavoriteMatches] = useState<string[]>(() => loadFavoriteMatches())
  const [isSimulating, setIsSimulating] = useState(false)
  const [, setClockTick] = useState(0)

  // Re-render relative "updated Xs ago" label every 15s
  useEffect(() => {
    const id = setInterval(() => setClockTick((t) => t + 1), 15_000)
    return () => clearInterval(id)
  }, [])

  const statusQuery = useQuery({
    queryKey: ['status'],
    queryFn: api.getStatus,
    staleTime: 60_000,
  })

  const liveQuery = useQuery({
    queryKey: ['live', tour],
    queryFn: () => api.getLive(tour),
    refetchIntervalInBackground: false,
    refetchInterval: (query) => {
      const matches = query.state.data?.data ?? []
      if (matches.some((m) => m.status === 1)) return 45_000
      if (matches.some((m) => m.status === 2 || m.status === 0)) return 5 * 60_000
      return 15 * 60_000
    },
  })

  const upcomingQuery = useQuery({
    queryKey: ['upcoming', tour],
    queryFn: () => api.getUpcoming(tour),
    staleTime: 10 * 60_000,
  })

  const resultsQuery = useQuery({
    queryKey: ['results', tour, resultDays],
    queryFn: () => api.getResults(tour, resultDays),
    staleTime: 5 * 60_000,
  })

  const rankingsPreviewQuery = useQuery({
    queryKey: ['rankings', 'MoneyRankings'],
    queryFn: () => api.getRankings('MoneyRankings'),
    staleTime: 30 * 60_000,
  })

  const eventsPreviewQuery = useQuery({
    queryKey: ['events', tour],
    queryFn: () => api.getEvents(tour),
    staleTime: 10 * 60_000,
  })

  const liveMatches = liveQuery.data?.data ?? []
  const upcomingMatches = upcomingQuery.data?.data ?? []
  const resultMatches = resultsQuery.data?.data ?? []
  const liveCount = liveMatches.filter((m) => m.status === 1).length
  const meta = liveQuery.data?.meta
  const mode = statusQuery.data?.mode ?? meta?.mode ?? 'demo'
  const lastFetched = meta?.fetchedAt

  const handleToggleFavoritePlayer = useCallback((playerId: number) => {
    setFavoritePlayers((prev) => {
      const next = prev.includes(playerId)
        ? prev.filter((id) => id !== playerId)
        : [...prev, playerId]
      saveFavoritePlayers(next)
      return next
    })
  }, [])

  const handleToggleFavoriteMatch = useCallback((matchKey: string) => {
    setFavoriteMatches((prev) => {
      const next = prev.includes(matchKey)
        ? prev.filter((k) => k !== matchKey)
        : [...prev, matchKey]
      saveFavoriteMatches(next)
      return next
    })
  }, [])

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      liveQuery.refetch(),
      upcomingQuery.refetch(),
      resultsQuery.refetch(),
      queryClient.invalidateQueries({ queryKey: ['event-detail'] }),
    ])
  }, [liveQuery, upcomingQuery, resultsQuery, queryClient])

  const handleSimulateTick = useCallback(async () => {
    setIsSimulating(true)
    try {
      await api.simulateDemoTick()
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['live'] }),
        queryClient.invalidateQueries({ queryKey: ['event-detail'] }),
        queryClient.invalidateQueries({ queryKey: ['match-detail'] }),
      ])
    } finally {
      setIsSimulating(false)
    }
  }, [queryClient])

  const handleOpenEvent = useCallback((eventId: number) => {
    setSelectedEventId(eventId)
    setActiveTab('tournaments')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleTabChange = useCallback((tab: MainTab) => {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const allLoadedMatches = [...liveMatches, ...upcomingMatches, ...resultMatches]
  const favBadgeCount = favoritePlayers.length + favoriteMatches.length
  const isRefreshing =
    liveQuery.isFetching || upcomingQuery.isFetching || resultsQuery.isFetching

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        tour={tour}
        onTourChange={(nextTour) => {
          setTour(nextTour)
          setSelectedEventId(null)
        }}
        liveCount={liveCount}
        favCount={favBadgeCount}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        mode={mode}
      />

      <main className="app-main">
        <div className="status-strip" role="status" aria-live="polite">
          <div className="status-strip-left">
            <span className={`mode-tag ${mode}`}>
              {mode === 'live' ? 'Live API' : 'Demo Mode'}
            </span>
            <span>
              {mode === 'demo' ? (
                <>
                  Showing sample fixtures · add <code>SNOOKER_API_HEADER</code> to <code>.env</code> for live scores
                </>
              ) : (
                <>
                  Connected to api.snooker.org
                  {meta?.rateLimited ? ' · rate-limit backoff active' : ''}
                  {lastFetched ? ` · updated ${formatRelativeTime(lastFetched)}` : ''}
                </>
              )}
            </span>
          </div>

          <div className="status-strip-right">
            {mode === 'demo' ? (
              <button
                id="btn-simulate-tick"
                type="button"
                className="sim-btn"
                onClick={handleSimulateTick}
                disabled={isSimulating}
                title="Advance ongoing demo matches by one frame to preview live score updates"
              >
                <Zap size={13} aria-hidden="true" />
                {isSimulating ? 'Updating…' : 'Simulate frame'}
              </button>
            ) : (
              <span className="tabular status-refresh-label">
                Auto-refresh {liveCount > 0 ? '45s' : '5m'}
              </span>
            )}
          </div>
        </div>

        {activeTab === 'live' && (
          <LiveView
            tour={tour}
            mode={mode}
            subTab={liveSubTab}
            onSubTabChange={setLiveSubTab}
            liveMatches={liveMatches}
            upcomingMatches={upcomingMatches}
            resultMatches={resultMatches}
            rankings={rankingsPreviewQuery.data?.data ?? []}
            events={eventsPreviewQuery.data?.data ?? []}
            resultDays={resultDays}
            onResultDaysChange={setResultDays}
            isLoading={
              liveSubTab === 'today'
                ? liveQuery.isLoading
                : liveSubTab === 'upcoming'
                ? upcomingQuery.isLoading
                : resultsQuery.isLoading
            }
            error={
              (liveSubTab === 'today'
                ? liveQuery.error
                : liveSubTab === 'upcoming'
                ? upcomingQuery.error
                : resultsQuery.error) as Error | null
            }
            favoriteMatches={favoriteMatches}
            onToggleFavoriteMatch={handleToggleFavoriteMatch}
            onSelectMatch={setSelectedMatch}
            onOpenEvent={handleOpenEvent}
            onOpenRankings={() => handleTabChange('rankings')}
          />
        )}

        {activeTab === 'tournaments' && (
          <TournamentsView
            tour={tour}
            selectedEventId={selectedEventId}
            onSelectEvent={setSelectedEventId}
            favoriteMatches={favoriteMatches}
            onToggleFavoriteMatch={handleToggleFavoriteMatch}
            onSelectMatch={setSelectedMatch}
          />
        )}

        {activeTab === 'rankings' && (
          <RankingsView
            mode={mode}
            favoritePlayers={favoritePlayers}
            onToggleFavoritePlayer={handleToggleFavoritePlayer}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            allMatches={allLoadedMatches}
            rankings={rankingsPreviewQuery.data?.data ?? []}
            favoritePlayers={favoritePlayers}
            favoriteMatches={favoriteMatches}
            onToggleFavoritePlayer={handleToggleFavoritePlayer}
            onToggleFavoriteMatch={handleToggleFavoriteMatch}
            onSelectMatch={setSelectedMatch}
            onBrowseRankings={() => setActiveTab('rankings')}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            <strong>Baize Snooker Live</strong> ·{' '}
            {mode === 'demo'
              ? 'All displayed scores, fixtures, and rankings are sample placeholder data.'
              : 'Personal snooker scores & live updates.'}
          </span>
          <span className="footer-links">
            <button type="button" className="footer-link-btn" onClick={() => handleTabChange('live')}>
              Match Centre
            </button>
            <button type="button" className="footer-link-btn" onClick={() => handleTabChange('rankings')}>
              Rankings
            </button>
            <button type="button" className="footer-link-btn" onClick={() => handleTabChange('tournaments')}>
              Tournaments
            </button>
            <span className="footer-attribution">
              <a href="https://api.snooker.org/" target="_blank" rel="noreferrer">
                snooker.org
              </a>{' '}
              (non-commercial use)
            </span>
          </span>
        </div>
      </footer>

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} liveCount={liveCount} />

      {selectedMatch && (
        <MatchDrawer
          match={selectedMatch}
          mode={mode}
          onClose={() => setSelectedMatch(null)}
          onOpenEvent={handleOpenEvent}
          favoritePlayers={favoritePlayers}
          onToggleFavoritePlayer={handleToggleFavoritePlayer}
          isMatchFavorited={favoriteMatches.includes(selectedMatch.key)}
          onToggleFavoriteMatch={handleToggleFavoriteMatch}
        />
      )}
    </div>
  )
}
