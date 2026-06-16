import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'

const LABELS = ['A', 'B', 'C', 'D']

interface Props {
  index: number
  text: string
  selected: boolean
  confirmed: boolean
  correct: boolean
  eliminated: boolean
  onSelect: () => void
  onConfirm: () => void
}

export function AnswerOption({
  index,
  text,
  selected,
  confirmed,
  correct,
  eliminated,
  onSelect,
  onConfirm,
}: Props) {
  if (eliminated) {
    return (
      <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl opacity-20 pointer-events-none select-none">
        <span className="relative w-8 h-8 shrink-0 flex items-center justify-center">
          <span className="absolute inset-0.5 rotate-45 rounded-[4px] bg-[var(--bg-card)] border border-[var(--border-subtle)]" />
          <span className="relative z-10 text-sm font-extrabold text-[var(--text-muted)]">
            {LABELS[index]}
          </span>
        </span>
        <span className="text-[var(--text-muted)] line-through">{text}</span>
      </div>
    )
  }

  const isWrongPick = confirmed && selected && !correct
  const isCorrectReveal = confirmed && correct

  let tileClass = 'answer-tile'
  let textColor = 'text-[var(--text-primary)]'
  let diamondClass = 'bg-[var(--bg-card)] border border-[var(--border-subtle)]'
  let labelTextColor = 'text-[var(--text-secondary)]'

  if (isCorrectReveal) {
    tileClass = 'border border-green-400/70'
    textColor = 'text-green-200'
    diamondClass = 'bg-gradient-to-br from-green-400 to-green-600 border border-green-300/60'
    labelTextColor = 'text-black'
  } else if (isWrongPick) {
    tileClass = 'border border-red-400/70'
    textColor = 'text-red-200'
    diamondClass = 'bg-gradient-to-br from-red-400 to-red-600 border border-red-300/60'
    labelTextColor = 'text-black'
  } else if (selected) {
    tileClass = 'answer-tile border border-[var(--highlight)]/70'
    textColor = 'text-[var(--text-primary)]'
    diamondClass = 'bg-gradient-to-br from-[var(--accent-start)] to-[var(--accent-end)] border border-[var(--accent-start)]/50'
    labelTextColor = 'text-white'
  } else if (confirmed) {
    tileClass = 'answer-tile opacity-35'
  }

  const handleClick = () => {
    if (confirmed) return
    if (selected) {
      onConfirm()
    } else {
      onSelect()
    }
  }

  const shakeAnim = isWrongPick ? { x: [0, -9, 8, -6, 5, -2, 0] } : { x: 0 }

  return (
    <motion.button
      whileHover={confirmed ? {} : { scale: 1.01, x: 4 }}
      whileTap={confirmed ? {} : { scale: 0.98 }}
      animate={shakeAnim}
      transition={
        isWrongPick
          ? { duration: 0.45, ease: 'easeOut' }
          : { type: 'spring', stiffness: 400, damping: 25 }
      }
      onClick={handleClick}
      className={[
        'relative w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors duration-200 cursor-pointer overflow-hidden',
        tileClass,
        textColor,
        confirmed ? 'cursor-default' : '',
      ].join(' ')}
      aria-label={`Option ${LABELS[index]}: ${text}${selected ? ' (selected — tap again to confirm)' : ''}`}
    >
      {/* Reveal flash — fires once when this tile becomes the confirmed answer */}
      {isCorrectReveal && (
        <motion.span
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(74,222,128,0.55), transparent 70%)' }}
          initial={{ opacity: 0.9 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      )}
      {isWrongPick && (
        <motion.span
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(248,113,113,0.55), transparent 70%)' }}
          initial={{ opacity: 0.9 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      )}

      <span className="relative z-10 w-8 h-8 shrink-0 flex items-center justify-center">
        <span className={['absolute inset-0.5 rotate-45 rounded-[4px] transition-colors', diamondClass].join(' ')} />
        <span className={['relative z-10 text-sm font-extrabold', labelTextColor].join(' ')}>
          {isCorrectReveal ? <Check size={15} strokeWidth={3} /> : isWrongPick ? <X size={15} strokeWidth={3} /> : LABELS[index]}
        </span>
      </span>
      <span className="relative z-10 font-medium leading-snug flex-1 min-w-0">{text}</span>
      {selected && !confirmed && (
        <motion.span
          className="relative z-10 ml-auto shrink-0 text-[10px] font-bold uppercase tracking-wider text-[var(--highlight)] bg-[var(--highlight)]/15 border border-[var(--highlight)]/30 px-2 py-1 rounded-full whitespace-nowrap"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        >
          Tap to lock in
        </motion.span>
      )}
    </motion.button>
  )
}
