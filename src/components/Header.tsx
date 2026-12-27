import { Calendar, Radio, RefreshCw, Star, Trophy } from 'lucide-react'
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
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          id="nav-brand-btn"
          type="button"
          className="brand"
          onClick={() => onTabChange('live')}
          aria-label="Baize Home"
        >
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-ball" />
          </span>
          <span className="brand-name">Baize</span>
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            id="nav-tab-live"
            type="button"
            className={`nav-btn ${activeTab === 'live' ? 'active' : ''}`}
            onClick={() => onTabChange('live')}
          >
            <Radio size={15} />
            <span>Scores</span>
            {liveCount > 0 && <span className="nav-badge">{liveCount}</span>}
          </button>

          <button
            id="nav-tab-tournaments"
            type="button"
            className={`nav-btn ${activeTab === 'tournaments' ? 'active' : ''}`}
            onClick={() => onTabChange('tournaments')}
          >
            <Calendar size={15} />
            <span>Tournaments</span>
          </button>

          <button
            id="nav-tab-rankings"
            type="button"
            className={`nav-btn ${activeTab === 'rankings' ? 'active' : ''}`}
            onClick={() => onTabChange('rankings')}
          >
            <Trophy size={15} />
            <span>Rankings</span>
          </button>

          <button
            id="nav-tab-favorites"
            type="button"
            className={`nav-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => onTabChange('favorites')}
          >
            <Star size={15} />
            <span>Following</span>
            {favCount > 0 && <span className="nav-badge muted">{favCount}</span>}
          </button>
        </nav>

        <div className="header-actions">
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
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
    </header>
  )
}
