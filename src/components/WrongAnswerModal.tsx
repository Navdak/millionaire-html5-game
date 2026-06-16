import { motion, AnimatePresence } from 'framer-motion'
import { ShieldX, PlayCircle, DoorOpen } from 'lucide-react'
import { Button } from './Button'

interface Props {
  open: boolean
  onWatchAd: () => void
  onGiveUp: () => void
}

const ring = {
  animate: {
    scale: [1, 1.18, 1],
    opacity: [0.6, 0.15, 0.6],
  },
  transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const },
}

export function WrongAnswerModal({ open, onWatchAd, onGiveUp }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />

          {/* Sheet */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 flex flex-col max-w-lg mx-auto"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          >
            <div
              className="relative rounded-t-3xl overflow-hidden px-6 pt-8 pb-10 flex flex-col items-center gap-5"
              style={{
                background: 'linear-gradient(180deg, #1a0808 0%, var(--bg-primary) 60%)',
                borderTop: '1px solid rgba(239,68,68,0.25)',
              }}
            >
              {/* Drag handle */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/15" />

              {/* Icon with pulsing rings */}
              <div className="relative flex items-center justify-center mt-2">
                <motion.div
                  className="absolute w-28 h-28 rounded-full border-2 border-red-500/50"
                  animate={ring.animate}
                  transition={{ ...ring.transition, delay: 0 }}
                />
                <motion.div
                  className="absolute w-20 h-20 rounded-full border border-red-400/40"
                  animate={ring.animate}
                  transition={{ ...ring.transition, delay: 0.4 }}
                />
                <motion.div
                  initial={{ scale: 0.3, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.1 }}
                >
                  <ShieldX
                    size={64}
                    className="text-red-500 drop-shadow-[0_0_18px_rgba(239,68,68,0.6)]"
                    strokeWidth={1.5}
                  />
                </motion.div>
              </div>

              {/* Label */}
              <motion.p
                className="text-red-400/80 text-xs font-bold uppercase tracking-[0.2em]"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                Wrong Answer
              </motion.p>

              {/* Primary quote */}
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <p
                  className="text-2xl font-extrabold leading-tight mb-2"
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Failing doesn't mean<br />you are a failure.
                </p>
                <p className="text-[var(--text-muted)] text-sm leading-relaxed">
                  Every champion was once a contender<br />who refused to give up.
                </p>
              </motion.div>

              {/* Divider */}
              <motion.div
                className="w-full h-px bg-gradient-to-r from-transparent via-[var(--border-subtle)] to-transparent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              />

              {/* Buttons */}
              <motion.div
                className="w-full flex flex-col gap-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Button variant="gold" fullWidth size="lg" onClick={onWatchAd}>
                  <PlayCircle size={18} />
                  Watch Ad · Continue
                </Button>
                <Button variant="ghost" fullWidth onClick={onGiveUp}>
                  <DoorOpen size={15} />
                  Give Up
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
