import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { PRIZE_LADDER, QUESTIONS_PER_LEVEL, levelStartQuestion, type GameLevel } from '../game/prizeLadder'

interface Props {
  currentQuestion: number
  currentLevel: GameLevel
  onClick?: () => void
}

export function CompactLadder({ currentQuestion, currentLevel, onClick }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to keep the current rung in view
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const currentDot = el.querySelector('[data-current="true"]')
    if (currentDot) {
      currentDot.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [currentQuestion])

  // Just the climb within the current level — the only part that's relevant
  // to the player's immediate decision. Highest rung (milestone) at the top.
  const start = levelStartQuestion(currentLevel)
  const rungs = PRIZE_LADDER.slice(start - 1, start - 1 + QUESTIONS_PER_LEVEL).reverse()

  return (
    <motion.button
      onClick={onClick}
      className="relative flex flex-col items-center justify-center h-full py-3 px-3 cursor-pointer"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.4 }}
      aria-label="Prize ladder — tap to expand"
    >
      <div
        ref={scrollRef}
        className="relative flex flex-col items-center gap-2.5 max-h-[48vh] overflow-y-auto scrollbar-none py-1"
      >
        {/* Connecting rail */}
        <div className="absolute top-2 bottom-2 w-px bg-[var(--border-subtle)]" />

        {rungs.map((rung) => {
          const isCurrent = rung.question === currentQuestion
          const isPast = rung.question < currentQuestion
          const isMilestone = rung.isMilestone
          const dotSize = isMilestone ? 12 : 8

          return (
            <motion.span
              key={rung.question}
              data-current={isCurrent ? 'true' : undefined}
              className="relative z-10 flex items-center justify-center shrink-0"
              style={{ width: dotSize, height: dotSize }}
              animate={isCurrent ? { scale: [1, 1.35, 1] } : {}}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: isCurrent
                    ? 'var(--highlight)'
                    : isMilestone
                    ? 'var(--gold-start)'
                    : isPast
                    ? 'var(--text-muted)'
                    : 'var(--border-subtle)',
                  opacity: isPast && !isCurrent ? 0.35 : 1,
                  boxShadow: isCurrent
                    ? '0 0 10px var(--glow)'
                    : isMilestone
                    ? '0 0 6px color-mix(in srgb, var(--gold-start) 40%, transparent)'
                    : 'none',
                }}
              />
            </motion.span>
          )
        })}
      </div>

      <ChevronRight size={12} className="text-[var(--text-muted)] mt-2 opacity-50 shrink-0" />
    </motion.button>
  )
}
