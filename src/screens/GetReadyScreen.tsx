import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../game/gameStore'

export function GetReadyScreen() {
  const { currentLevel, currentQuestion, setPhase } = useGameStore()
  const [count, setCount] = useState(3)

  useEffect(() => {
    if (count <= 0) {
      setPhase('playing')
      return
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [count, setPhase])

  const levelLabel = currentLevel <= 2 ? 'Easy' : currentLevel <= 5 ? 'Medium' : currentLevel <= 8 ? 'Hard' : 'Expert'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] text-center px-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="text-[var(--text-muted)] text-sm uppercase tracking-widest mb-1">
          Level {currentLevel} — {levelLabel}
        </p>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Sora' }}>
          Target: <span className="text-gold">$1,000,000</span>
        </h2>
        <p className="text-[var(--text-secondary)] text-sm mt-1">
          Starting at Question {currentQuestion}
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {count > 0 ? (
          <motion.div
            key={count}
            className="w-28 h-28 rounded-full flex items-center justify-center text-6xl font-black border-2 border-[var(--highlight)]/40 shadow-2xl"
            style={{
              background: 'radial-gradient(circle, rgba(245,200,66,0.15) 0%, transparent 70%)',
              color: 'var(--highlight)',
              textShadow: '0 0 30px var(--glow)',
            }}
            initial={{ scale: 1.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {count}
          </motion.div>
        ) : (
          <motion.div
            key="go"
            className="text-5xl font-black text-gold"
            style={{ fontFamily: 'Sora', textShadow: '0 0 40px var(--glow)' }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 1.2, 1], opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            GO!
          </motion.div>
        )}
      </AnimatePresence>

      <motion.p
        className="mt-10 text-[var(--text-muted)] text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Get ready…
      </motion.p>
    </div>
  )
}
