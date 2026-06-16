import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw } from 'lucide-react'

interface Props {
  open: boolean
  questionNumber: number
  onComplete: () => void
}

const QUOTES = [
  { main: 'Failing doesn\'t mean you are a failure.', sub: 'It means you\'re brave enough to try.' },
  { main: 'Every setback is a setup for a comeback.', sub: 'You\'re closer than you think.' },
  { main: 'The comeback is always stronger than the setback.', sub: 'Go get what\'s yours.' },
]

const DURATION = 3200

export function ReplayAnimation({ open, questionNumber, onComplete }: Props) {
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!open) { setStarted(false); setQuoteIndex(0); return }
    setStarted(true)

    const cycleId = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % QUOTES.length)
    }, DURATION / QUOTES.length)

    const doneId = setTimeout(() => {
      onComplete()
    }, DURATION)

    return () => { clearInterval(cycleId); clearTimeout(doneId) }
  }, [open])

  const quote = QUOTES[quoteIndex]

  return (
    <AnimatePresence>
      {open && started && (
        <motion.div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          style={{ background: 'var(--bg-primary)' }}
        >
          {/* Ambient glow */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <motion.div
              className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full"
              style={{ background: 'radial-gradient(circle, var(--glow) 0%, transparent 70%)' }}
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          {/* Center stack */}
          <div className="relative flex flex-col items-center gap-6 px-8 max-w-sm w-full">
            {/* Spinning rewind icon */}
            <div className="relative flex items-center justify-center">
              {/* Outer ring */}
              <motion.div
                className="absolute w-28 h-28 rounded-full border border-[var(--highlight)]/20"
                animate={{ rotate: -360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              />
              {/* Inner ring dashes */}
              <motion.div
                className="absolute w-20 h-20 rounded-full border-2 border-dashed border-[var(--highlight)]/30"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              />
              {/* Icon */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                style={{
                  filter: 'drop-shadow(0 0 16px var(--glow))',
                  background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                <RotateCcw size={48} strokeWidth={2} className="text-[var(--highlight)]" />
              </motion.div>
            </div>

            {/* Status text */}
            <div className="text-center">
              <p className="text-[var(--text-muted)] text-xs uppercase tracking-[0.2em] mb-1">
                Taking you back
              </p>
              <p className="text-[var(--text-primary)] font-bold text-lg" style={{ fontFamily: 'Sora' }}>
                Question {questionNumber}
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-subtle)]">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, var(--gold-start), var(--gold-end))',
                  boxShadow: '0 0 8px var(--glow)',
                }}
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: DURATION / 1000, ease: 'linear' }}
              />
            </div>

            {/* Quote (cycles) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={quoteIndex}
                className="text-center"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45 }}
              >
                <p
                  className="text-xl font-extrabold leading-snug mb-2"
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {quote.main}
                </p>
                <p className="text-[var(--text-muted)] text-sm">{quote.sub}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
