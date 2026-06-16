import { motion } from 'framer-motion'
import { Divide, Bot, BarChart2, RefreshCw } from 'lucide-react'
import type { LifelineId } from '../game/lifelines'
import { useT } from '../i18n/useT'

interface Props {
  id: LifelineId
  used: boolean
  onClick: () => void
  disabled?: boolean
}

const ICONS: Record<LifelineId, React.ReactNode> = {
  'fifty-fifty': <Divide size={16} />,
  'ask-ai': <Bot size={16} />,
  'audience-poll': <BarChart2 size={16} />,
  'switch-question': <RefreshCw size={16} />,
}

export function LifelineButton({ id, used, onClick, disabled }: Props) {
  const t = useT()
  const labels: Record<LifelineId, string> = {
    'fifty-fifty': t.fiftyFifty,
    'ask-ai': t.askAi,
    'audience-poll': t.audiencePoll,
    'switch-question': t.switchQuestion,
  }
  const label = labels[id]
  const isDisabled = used || disabled

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.08, y: -2 }}
      whileTap={isDisabled ? {} : { scale: 0.92, y: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      aria-label={`Lifeline: ${label}${used ? ' (used)' : ''}`}
      aria-disabled={isDisabled}
      className={[
        'btn-tactile-outline flex flex-col items-center justify-center gap-0.5 w-14 h-14 rounded-xl border transition-colors duration-200 text-[10px] font-medium',
        isDisabled
          ? 'opacity-25 cursor-not-allowed border-[var(--border-subtle)] text-[var(--text-muted)]'
          : 'glass-card border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--highlight)]/80 hover:shadow-[0_0_18px_var(--glow)] hover:text-[var(--highlight)] cursor-pointer',
      ].join(' ')}
    >
      <span className="leading-none">{ICONS[id]}</span>
      <span className="leading-none">{label}</span>
    </motion.button>
  )
}
