import { motion } from 'framer-motion'

interface Props {
  timeLeft: number
  totalSeconds: number
  size?: number
}

export function TimerRing({ timeLeft, totalSeconds, size = 56 }: Props) {
  const progress = timeLeft / totalSeconds
  const radius = (size - 8) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progress)

  const color =
    progress > 0.5 ? 'var(--accent-start)' : progress > 0.25 ? '#f97316' : '#ef4444'

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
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
      <span
        className="relative z-10 text-sm font-bold tabular-nums"
        style={{ color }}
      >
        {timeLeft}
      </span>
    </div>
  )
}
