import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  amount: number
  formatter: (n: number) => string
  className?: string
  durationMs?: number
  delayMs?: number
}

// Ease-out cubic count-up — turns a static number into a brief, weighty reveal
// for moments (winnings, bankable amounts) that should feel earned, not printed.
export function CountUpAmount({ amount, formatter, className = '', durationMs = 1200, delayMs = 200 }: Props) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let raf = 0
    setDisplay(0)

    const startTimeout = setTimeout(() => {
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min((now - start) / durationMs, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setDisplay(Math.round(amount * eased))
        if (progress < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, delayMs)

    return () => {
      clearTimeout(startTimeout)
      cancelAnimationFrame(raf)
    }
  }, [amount, durationMs, delayMs])

  return (
    <motion.span
      className={className}
      style={{ fontFamily: 'Sora, sans-serif' }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: delayMs / 1000, duration: 0.3 }}
    >
      {formatter(display)}
    </motion.span>
  )
}
