import { motion } from 'framer-motion'
import { PRIZE_LADDER, TOTAL_LEVELS, formatAmount, type GameLevel } from '../game/prizeLadder'

interface Props {
  currentQuestion: number
  currentLevel?: GameLevel
  bankedAmount: number
}

const TIER_LABEL: Record<number, string> = {
  1: 'Easy', 2: 'Easy',
  3: 'Medium', 4: 'Medium', 5: 'Medium',
  6: 'Hard', 7: 'Hard', 8: 'Hard',
  9: 'Expert', 10: 'Expert',
}

const ALL_LEVELS = Array.from({ length: TOTAL_LEVELS }, (_, i) => TOTAL_LEVELS - i) as GameLevel[]

export function PrizeLadder({ currentQuestion, currentLevel, bankedAmount }: Props) {
  const nearbyLevels = currentLevel
    ? ALL_LEVELS.filter((l) => Math.abs(l - currentLevel) <= 2)
    : ALL_LEVELS

  const levelsToShow = currentLevel ? nearbyLevels : ALL_LEVELS

  return (
    <div className="flex flex-col gap-0.5 w-full max-h-[60vh] overflow-y-auto">
      {levelsToShow.map((lvl) => {
        const rungs = PRIZE_LADDER.filter((r) => r.level === lvl).reverse()
        const isCurrentLevel = lvl === currentLevel
        return (
          <div key={lvl} className="mb-1">
            <div className={[
              'text-[10px] uppercase tracking-widest mb-0.5 px-1 flex items-center gap-1.5',
              isCurrentLevel ? 'text-[var(--highlight)] font-bold' : 'text-[var(--text-muted)]',
            ].join(' ')}>
              {isCurrentLevel && <span className="w-1.5 h-1.5 rounded-full bg-[var(--highlight)] inline-block" />}
              Level {lvl} · {TIER_LABEL[lvl]}
            </div>
            {rungs.map((rung) => {
              const isCurrent = rung.question === currentQuestion
              const isPast = rung.question < currentQuestion
              const isMilestone = rung.isMilestone

              return (
                <motion.div
                  key={rung.question}
                  animate={isCurrent ? { x: [0, 3, 0] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className={[
                    'flex items-center justify-between px-2 py-1 rounded-lg mb-0.5 transition-all text-xs',
                    isCurrent
                      ? 'bg-[var(--highlight)]/20 border border-[var(--highlight)]/50 text-[var(--highlight)] font-bold'
                      : isPast
                      ? 'text-[var(--text-muted)] opacity-40'
                      : 'text-[var(--text-secondary)]',
                    isMilestone ? 'border-l-2 border-l-[var(--gold-start)]' : '',
                  ].join(' ')}
                >
                  <span className="opacity-60">{rung.question}</span>
                  <span className={isMilestone ? 'text-gold font-semibold' : ''}>
                    {formatAmount(rung.amount)}
                  </span>
                </motion.div>
              )
            })}
          </div>
        )
      })}

      {bankedAmount > 0 && (
        <div className="mt-1 px-2 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-400 flex justify-between">
          <span>Banked</span>
          <span className="font-bold">{formatAmount(bankedAmount)}</span>
        </div>
      )}
    </div>
  )
}
