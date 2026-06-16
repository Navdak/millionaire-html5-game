import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Trophy, Target } from 'lucide-react'
import { useProfileStore, type GameResult } from '../game/profileStore'
import { formatAmount } from '../game/prizeLadder'
import { Button } from '../components/Button'

type Tab = 'all-time' | 'weekly' | 'daily' | 'country'

function isWithin(days: number, dateStr: string): boolean {
  const d = new Date(dateStr)
  const now = new Date()
  return (now.getTime() - d.getTime()) < days * 24 * 60 * 60 * 1000
}

export function LeaderboardScreen() {
  const navigate = useNavigate()
  const { recentResults, playerName, country } = useProfileStore()
  const [tab, setTab] = useState<Tab>('all-time')

  const getResults = (): GameResult[] => {
    let results = [...recentResults]
    if (tab === 'daily') results = results.filter((r) => isWithin(1, r.date))
    else if (tab === 'weekly') results = results.filter((r) => isWithin(7, r.date))
    else if (tab === 'country') results = results.filter((r) => r.country === country)
    return results.sort((a, b) => b.winnings - a.winnings).slice(0, 20)
  }

  const results = getResults()

  const tabs: { id: Tab; label: string }[] = [
    { id: 'all-time', label: 'All Time' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'daily', label: 'Daily' },
    { id: 'country', label: 'Country' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-6 pb-4">
        <motion.button
          onClick={() => navigate(-1)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          className="btn-tactile-outline w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </motion.button>
        <h1 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2" style={{ fontFamily: 'Sora' }}>
          <Trophy size={20} className="text-gold" />
          Leaderboard
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 mb-4 glass-card rounded-xl p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={[
              'relative flex-1 py-2 rounded-lg text-xs font-semibold transition-colors',
              tab === t.id ? 'text-[var(--highlight)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
            ].join(' ')}
          >
            {tab === t.id && (
              <motion.div
                layoutId="leaderboard-tab-pill"
                className="absolute inset-0 rounded-lg bg-[var(--highlight)]/20 border border-[var(--highlight)]/40"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="flex-1 px-4 overflow-y-auto pb-6">
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <Target size={40} className="text-[var(--text-muted)] opacity-50" />
            <p className="text-[var(--text-muted)] text-sm text-center">
              No results yet for this period.<br />Play a game to appear here!
            </p>
            <Button variant="gold" onClick={() => navigate('/play')}>Play Now</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {results.map((r, idx) => {
              const isMe = r.playerName === playerName
              const medalBg = idx === 0
                ? 'linear-gradient(135deg, #fde68a, #d97706)'
                : idx === 1
                  ? 'linear-gradient(135deg, #e2e8f0, #94a3b8)'
                  : 'linear-gradient(135deg, #d6a06a, #92511f)'
              const showTrophy = idx <= 2
              return (
                <motion.div
                  key={r.id}
                  className={[
                    'flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors',
                    isMe
                      ? 'bg-[var(--highlight)]/10 border-[var(--highlight)]/30'
                      : 'glass-card border-[var(--border-subtle)]',
                  ].join(' ')}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <span className="w-8 h-8 flex-shrink-0 flex items-center justify-center">
                    {showTrophy
                      ? (
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center text-black shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
                          style={{ background: medalBg }}
                        >
                          <Trophy size={15} strokeWidth={2} />
                        </span>
                      )
                      : <span className="text-xs font-bold text-[var(--text-muted)]">#{idx + 1}</span>
                    }
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${isMe ? 'text-[var(--highlight)]' : 'text-[var(--text-primary)]'}`}>
                      {r.playerName} {isMe && '(You)'}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{r.country} · {r.correctAnswers}/{r.questionsAnswered} correct</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gold">{formatAmount(r.winnings)}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {new Date(r.date).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
