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
      <button
        id="mobile-nav-live"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'live' ? 'active' : ''}`}
        onClick={() => onTabChange('live')}
      >
        <Radio size={19} />
        <span>Scores</span>
        {liveCount > 0 && <span className="bottom-badge">{liveCount}</span>}
      </button>

      <button
        id="mobile-nav-tournaments"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'tournaments' ? 'active' : ''}`}
        onClick={() => onTabChange('tournaments')}
      >
        <Calendar size={19} />
        <span>Events</span>
      </button>

      <button
        id="mobile-nav-rankings"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'rankings' ? 'active' : ''}`}
        onClick={() => onTabChange('rankings')}
      >
        <Trophy size={19} />
        <span>Rankings</span>
      </button>

      <button
        id="mobile-nav-favorites"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'favorites' ? 'active' : ''}`}
        onClick={() => onTabChange('favorites')}
      >
        <Star size={19} />
        <span>Following</span>
      </button>
    </nav>
  )
}
