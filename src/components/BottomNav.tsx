import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Trophy, Settings } from 'lucide-react'
import { useT } from '../i18n/useT'

export function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const t = useT()

  const tabs = [
    { path: '/home', icon: Home, label: t.home },
    { path: '/leaderboard', icon: Trophy, label: t.leaderboard },
    { path: '/settings', icon: Settings, label: t.settings },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pb-4 z-30 pointer-events-none">
      <div className="glass-card rounded-2xl flex items-center justify-around py-2 border border-[var(--border-subtle)] pointer-events-auto">
        {tabs.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-colors"
              aria-label={label}
            >
              <span
                className={[
                  'flex items-center justify-center w-9 h-9 rounded-xl transition-colors',
                  active ? 'bg-[var(--accent-mid)]/20 text-[var(--accent-start)]' : 'text-[var(--text-muted)]',
                ].join(' ')}
              >
                <Icon size={19} />
              </span>
              <span className={['text-[10px] font-medium', active ? 'text-[var(--accent-start)]' : 'text-[var(--text-muted)]'].join(' ')}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
