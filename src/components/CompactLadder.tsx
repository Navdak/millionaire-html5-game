import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { PRIZE_LADDER, MILESTONE_AMOUNTS, formatAmount, TOTAL_LEVELS, type GameLevel } from '../game/prizeLadder'

interface Props {
  currentQuestion: number
  currentLevel: GameLevel
  onClick?: () => void
}

export function CompactLadder({ currentQuestion, currentLevel, onClick }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to keep current rung in view
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const currentRung = el.querySelector('[data-current="true"]')
    if (currentRung) {
      currentRung.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [currentQuestion])

  // Show milestones plus a few rungs around current position
  const visibleRungs = PRIZE_LADDER.filter((rung) => {
    const isMilestone = rung.isMilestone
    const isNearby = Math.abs(rung.question - currentQuestion) <= 2
    return isMilestone || isNearby
  })

  // Deduplicate (a rung can be both milestone and nearby)
  const seen = new Set<number>()
  const uniqueRungs = visibleRungs.filter((r) => {
    if (seen.has(r.question)) return false
    seen.add(r.question)
    return true
  }).sort((a, b) => b.question - a.question) // highest at top

  return (
    <motion.div
      className="relative flex flex-col items-center py-2 cursor-pointer"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.4 }}
      onClick={onClick}
      aria-label="Prize ladder — tap to expand"
    >
      {/* Header label */}
      <span className="text-[9px] uppercase tracking-widest text-[var(--text-muted)] mb-2 font-semibold">
        Ladder
      </span>

      {/* Rungs */}
      <div
        ref={scrollRef}
        className="flex flex-col gap-0.5 max-h-[45vh] overflow-y-auto scrollbar-none pr-1"
      >
        {uniqueRungs.map((rung) => {
          const isCurrent = rung.question === currentQuestion
          const isPast = rung.question < currentQuestion
          const isMilestone = rung.isMilestone
          const isLevelStart = rung.question === (rung.level - 1) * 10 + 1

          return (
            <motion.div
              key={rung.question}
              data-current={isCurrent ? 'true' : undefined}
              className={[
                'flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] transition-all whitespace-nowrap',
                isCurrent
                  ? 'bg-[var(--highlight)]/20 border border-[var(--highlight)]/60 text-[var(--highlight)] font-bold scale-105'
                  : isPast
                  ? 'text-[var(--text-muted)] opacity-40'
                  : 'text-[var(--text-secondary)]',
                isMilestone && !isCurrent && !isPast
                  ? 'border-l-2 border-l-[var(--gold-start)]/50'
                  : '',
              ].join(' ')}
              animate={isCurrent ? {
                boxShadow: [
                  '0 0 4px var(--glow)',
                  '0 0 12px var(--glow)',
                  '0 0 4px var(--glow)',
                ],
              } : {}}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              {/* Level indicator dot */}
              {isLevelStart && (
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{
                    background: isCurrent
                      ? 'var(--highlight)'
                      : 'var(--text-muted)',
                  }}
                />
              )}
              {!isLevelStart && <span className="w-1.5 shrink-0" />}

              {/* Amount */}
              <span className={isMilestone ? 'text-gold font-semibold' : ''}>
                {formatAmount(rung.amount)}
              </span>

              {/* Current marker */}
              {isCurrent && (
                <motion.span
                  className="text-[var(--highlight)] text-[8px] ml-0.5"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  ◀
                </motion.span>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Tap hint */}
      <span className="text-[8px] text-[var(--text-muted)] mt-2 opacity-60">
        Tap to expand
      </span>
    </motion.div>
  )
}
