import { motion, AnimatePresence } from 'framer-motion'
import { XCircle, PlayCircle, DoorOpen } from 'lucide-react'
import { Button } from './Button'

interface Props {
  open: boolean
  correctAnswer?: string
  yourAnswer?: string
  bankedAmount?: number
  onWatchAd: () => void
  onGiveUp: () => void
}

export function WrongAnswerModal({ open, correctAnswer, yourAnswer, bankedAmount, onWatchAd, onGiveUp }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 pb-8">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          {/* Card */}
          <motion.div
            className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
            style={{ background: 'linear-gradient(180deg, rgba(24,10,10,0.96), rgba(8,6,26,0.98))' }}
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 30 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          >
            {/* Top red accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-red-600" />

            <div className="p-6 flex flex-col items-center gap-4">
              {/* Icon */}
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
              >
                <XCircle size={44} className="text-red-400" strokeWidth={1.5} />
              </motion.div>

              {/* Title */}
              <motion.h2
                className="text-lg font-bold text-white"
                style={{ fontFamily: 'Sora, sans-serif' }}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                Incorrect
              </motion.h2>

              {/* Answer comparison — only if we have the answers */}
              {(correctAnswer || yourAnswer) && (
                <motion.div
                  className="w-full flex flex-col gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {yourAnswer && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-[var(--text-muted)] text-xs shrink-0">Your pick</span>
                      <span className="text-red-400 font-medium">— {yourAnswer}</span>
                    </div>
                  )}
                  {correctAnswer && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-[var(--text-muted)] text-xs shrink-0">Correct</span>
                      <span className="text-green-400 font-semibold">✓ {correctAnswer}</span>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Divider */}
              <div className="w-full h-px bg-white/8" />

              {/* Actions */}
              <motion.div
                className="w-full flex flex-col gap-2.5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Button variant="gold" fullWidth size="md" onClick={onWatchAd}>
                  <PlayCircle size={16} />
                  Watch Ad · Try Again
                </Button>
                <Button variant="ghost" size="sm" fullWidth onClick={onGiveUp}>
                  <DoorOpen size={14} />
                  Walk Away
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
