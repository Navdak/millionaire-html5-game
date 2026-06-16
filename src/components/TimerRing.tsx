import { motion } from 'framer-motion'

interface Props {
  timeLeft: number
  totalSeconds: number
  size?: number
}

export function TimerRing({ timeLeft, totalSeconds, size = 64 }: Props) {
  const progress = timeLeft / totalSeconds
  const radius = (size - 8) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progress)
  const critical = progress <= 0.25
  const warning = progress <= 0.5

  const color = warning ? (critical ? '#ef4444' : '#f97316') : 'var(--accent-start)'

  return (
    <motion.div
      className="relative flex items-center justify-center rounded-full"
      style={{ width: size, height: size }}
      animate={critical ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={critical ? { duration: 0.55, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
    >
      {critical && (
        <motion.div
          className="absolute inset-[-4px] rounded-full pointer-events-none"
          animate={{
            boxShadow: [
              '0 0 0px rgba(239,68,68,0)',
              '0 0 22px rgba(239,68,68,0.7)',
              '0 0 0px rgba(239,68,68,0)',
            ],
          }}
          transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <svg width={size} height={size} className="-rotate-90 absolute inset-0">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={4}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: 'linear' }}
        />
      </svg>
      <motion.span
        key={timeLeft}
        className="relative z-10 text-sm font-bold tabular-nums"
        style={{ color }}
        initial={{ scale: critical ? 1.4 : 1.2 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        {timeLeft}
      </motion.span>
    </motion.div>
  )
}
