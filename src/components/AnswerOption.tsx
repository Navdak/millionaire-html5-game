import { motion } from 'framer-motion'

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
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl opacity-20 pointer-events-none select-none">
        <span className="w-8 h-8 rounded-lg bg-[var(--bg-card)] flex items-center justify-center text-sm font-bold text-[var(--text-muted)]">
          {LABELS[index]}
        </span>
        <span className="text-[var(--text-muted)] line-through">{text}</span>
      </div>
    )
  }

  let bg = 'glass-card border border-[var(--border-subtle)]'
  let textColor = 'text-[var(--text-primary)]'
  let labelBg = 'bg-[var(--bg-card)]'
  let glow = ''

  if (confirmed) {
    if (correct) {
      bg = 'bg-green-500/20 border border-green-400/60'
      textColor = 'text-green-300'
      labelBg = 'bg-green-500/30'
      glow = 'shadow-[0_0_20px_rgba(34,197,94,0.4)]'
    } else if (selected) {
      bg = 'bg-red-500/20 border border-red-400/60'
      textColor = 'text-red-300'
      labelBg = 'bg-red-500/30'
      glow = 'shadow-[0_0_20px_rgba(239,68,68,0.4)]'
    }
  } else if (selected) {
    bg = 'bg-[var(--accent-start)]/15 border border-[var(--accent-start)]/60'
    textColor = 'text-[var(--accent-start)]'
    labelBg = 'bg-[var(--accent-start)]/20'
    glow = 'shadow-[0_0_15px_var(--accent-glow)]'
  }

  const handleClick = () => {
    if (confirmed) return
    if (selected) {
      onConfirm()
    } else {
      onSelect()
    }
  }

  return (
    <motion.button
      whileHover={confirmed ? {} : { scale: 1.01, x: 4 }}
      whileTap={confirmed ? {} : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={handleClick}
      className={[
        'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 cursor-pointer',
        bg,
        textColor,
        glow,
        confirmed ? 'cursor-default' : '',
      ].join(' ')}
      aria-label={`Option ${LABELS[index]}: ${text}${selected ? ' (selected — tap again to confirm)' : ''}`}
    >
      <span
        className={[
          'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition-colors',
          labelBg,
        ].join(' ')}
      >
        {LABELS[index]}
      </span>
      <span className="font-medium leading-snug">{text}</span>
      {selected && !confirmed && (
        <span className="ml-auto text-xs text-[var(--accent-start)] opacity-80 whitespace-nowrap">
          Tap to lock in
        </span>
      )}
    </motion.button>
  )
}
