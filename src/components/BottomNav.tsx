import { Calendar, Radio, Star, Trophy } from 'lucide-react'
import type { MainTab } from '../types'

interface BottomNavProps {
  activeTab: MainTab
  onTabChange: (tab: MainTab) => void
  liveCount: number
}

export function BottomNav({ activeTab, onTabChange, liveCount }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <div className="bottom-nav-inner">
        <button
          id="mobile-nav-live"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'live' ? 'active' : ''}`}
          aria-current={activeTab === 'live' ? 'page' : undefined}
          onClick={() => onTabChange('live')}
        >
          <span className="bottom-nav-icon-wrap" aria-hidden="true">
            <Radio size={20} />
            {liveCount > 0 && <span className="bottom-badge">{liveCount}</span>}
          </span>
          <span className="bottom-nav-label">Scores</span>
        </button>

        <button
          id="mobile-nav-tournaments"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'tournaments' ? 'active' : ''}`}
          aria-current={activeTab === 'tournaments' ? 'page' : undefined}
          onClick={() => onTabChange('tournaments')}
        >
          <span className="bottom-nav-icon-wrap" aria-hidden="true">
            <Calendar size={20} />
          </span>
          <span className="bottom-nav-label">Events</span>
        </button>

        <button
          id="mobile-nav-rankings"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'rankings' ? 'active' : ''}`}
          aria-current={activeTab === 'rankings' ? 'page' : undefined}
          onClick={() => onTabChange('rankings')}
        >
          <span className="bottom-nav-icon-wrap" aria-hidden="true">
            <Trophy size={20} />
          </span>
          <span className="bottom-nav-label">Rankings</span>
        </button>

        <button
          id="mobile-nav-favorites"
          type="button"
          className={`bottom-nav-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          aria-current={activeTab === 'favorites' ? 'page' : undefined}
          onClick={() => onTabChange('favorites')}
        >
          <span className="bottom-nav-icon-wrap" aria-hidden="true">
            <Star size={20} />
          </span>
          <span className="bottom-nav-label">Following</span>
        </button>
      </div>
    </nav>
  )
}
