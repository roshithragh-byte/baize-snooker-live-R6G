import { Calendar, Home, Radio, RefreshCw, Star, Trophy } from 'lucide-react'
import type { MainTab, TourCode } from '../types'
import { TOUR_LABELS } from '../utils'

interface HeaderProps {
  activeTab: MainTab
  onTabChange: (tab: MainTab) => void
  tour: TourCode
  onTourChange: (tour: TourCode) => void
  liveCount: number
  favCount: number
  isRefreshing: boolean
  onRefresh: () => void
  mode: 'live' | 'demo'
}

export function Header({
  activeTab,
  onTabChange,
  tour,
  onTourChange,
  liveCount,
  favCount,
  isRefreshing,
  onRefresh,
  mode,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          id="nav-brand-btn"
          type="button"
          className="brand"
          onClick={() => onTabChange('live')}
          aria-label="Baize Snooker Live Home"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="6.8" r="2.9" fill="#D9383A" />
              <circle cx="8.4" cy="13.2" r="2.9" fill="#E0E4DE" />
              <circle cx="15.6" cy="13.2" r="2.9" fill="#D4B46A" />
              <circle cx="12" cy="19.1" r="2.4" fill="#84D8A9" />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-name">Baize Snooker Live</span>
            <span className="brand-sub brand-sub-desktop">World Tour Centre</span>
            <span className="brand-sub brand-sub-mobile">
              {mode === 'demo' ? 'Sample Data' : 'Live API'}
            </span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            id="nav-tab-live"
            type="button"
            className={`nav-btn ${activeTab === 'live' ? 'active' : ''}`}
            aria-current={activeTab === 'live' ? 'page' : undefined}
            onClick={() => onTabChange('live')}
          >
            <Home size={16} aria-hidden="true" />
            <span>Scores</span>
            {liveCount > 0 && <span className="nav-badge">{liveCount}</span>}
          </button>

          <button
            id="nav-tab-tournaments"
            type="button"
            className={`nav-btn ${activeTab === 'tournaments' ? 'active' : ''}`}
            aria-current={activeTab === 'tournaments' ? 'page' : undefined}
            onClick={() => onTabChange('tournaments')}
          >
            <Calendar size={16} aria-hidden="true" />
            <span>Tournaments</span>
          </button>

          <button
            id="nav-tab-rankings"
            type="button"
            className={`nav-btn ${activeTab === 'rankings' ? 'active' : ''}`}
            aria-current={activeTab === 'rankings' ? 'page' : undefined}
            onClick={() => onTabChange('rankings')}
          >
            <Trophy size={16} aria-hidden="true" />
            <span>Rankings</span>
          </button>

          <button
            id="nav-tab-favorites"
            type="button"
            className={`nav-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            aria-current={activeTab === 'favorites' ? 'page' : undefined}
            onClick={() => onTabChange('favorites')}
          >
            <Star size={16} aria-hidden="true" />
            <span>Following</span>
            {favCount > 0 && <span className="nav-badge muted">{favCount}</span>}
          </button>
        </nav>

        <div className="header-actions">
          <span className={`header-mode-pill ${mode}`} role="status">
            {mode === 'live' ? (
              <>
                <Radio size={12} aria-hidden="true" />
                Live API
              </>
            ) : (
              'Sample Data'
            )}
          </span>

          <select
            id="tour-selector"
            aria-label="Select snooker tour"
            className="tour-select"
            value={tour}
            onChange={(e) => onTourChange(e.target.value as TourCode)}
          >
            {(Object.keys(TOUR_LABELS) as TourCode[]).map((code) => (
              <option key={code} value={code}>
                {TOUR_LABELS[code]}
              </option>
            ))}
          </select>

          <button
            id="btn-refresh"
            type="button"
            className={`icon-btn ${isRefreshing ? 'spinning' : ''}`}
            onClick={onRefresh}
            aria-label="Refresh scores"
            title="Refresh scores"
          >
            <RefreshCw size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
