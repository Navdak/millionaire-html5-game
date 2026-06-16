import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Smile, Target, Flame, Crown } from 'lucide-react'
import { useGameStore } from '../game/gameStore'
import { StudioBackground } from '../components/StudioBackground'
import { formatAmount, MILESTONE_AMOUNTS, TOTAL_LEVELS } from '../game/prizeLadder'

const TIER = (level: number) =>
  level <= 2
    ? { label: 'Easy', icon: <Smile size={14} /> }
    : level <= 5
      ? { label: 'Medium', icon: <Target size={14} /> }
      : level <= 8
        ? { label: 'Hard', icon: <Flame size={14} /> }
        : { label: 'Expert', icon: <Crown size={14} /> }

const TOTAL_DOTS = 4

function CountdownParticles({ id }: { id: string }) {
  return (
    <>
      {Array.from({ length: 14 }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / 14
        const dist = 60 + Math.random() * 50
        return (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
            style={{
              left: '50%',
              top: '50%',
              background: 'var(--highlight)',
              boxShadow: '0 0 6px var(--glow)',
            }}
            initial={{ x: 0, y: 0, opacity: 0.9, scale: 0 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist - 20,
              opacity: 0,
              scale: [0, 1, 0.3],
            }}
            transition={{ duration: 0.7 + Math.random() * 0.3, ease: 'easeOut' }}
          />
        )
      })}
    </>
  )
}

export function GetReadyScreen() {
  const { currentLevel, currentQuestion, setPhase } = useGameStore()
  const [count, setCount] = useState(3)
  const [showFlash, setShowFlash] = useState(false)

  useEffect(() => {
    if (count <= 0) {
      setShowFlash(true)
      const t = setTimeout(() => setPhase('playing'), 500)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [count, setPhase])

  const tier = TIER(currentLevel)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] text-center px-6 relative z-0 overflow-hidden">
      {/* Stage atmosphere builds during countdown */}
      <div className="absolute inset-0 pointer-events-none">
        <StudioBackground />
      </div>

      {/* Ambient pulse ring — intensifies with each tick */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--glow) 0%, transparent 70%)' }}
        animate={{
          scale: count > 0 ? [0.9, 1.15, 0.9] : [0.7, 1.6, 0.7],
          opacity: count > 0 ? [0.3, 0.6, 0.3] : [0.5, 0.8, 0.2],
        }}
        transition={{ duration: count > 0 ? 1.2 : 0.8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Level info */}
      <motion.div
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <p className="flex items-center justify-center gap-1.5 text-[var(--text-muted)] text-xs uppercase tracking-[0.2em] mb-1">
          <span className="text-[var(--highlight)]">{tier.icon}</span>
          Level {currentLevel} · {tier.label}
        </p>
        <h2 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Sora' }}>
          Target:{' '}
          <span className="text-gold">{formatAmount(MILESTONE_AMOUNTS[TOTAL_LEVELS])}</span>
        </h2>
        <p className="text-[var(--text-secondary)] text-xs mt-0.5">
          Starting at Question {currentQuestion}
        </p>
      </motion.div>

      {/* Countdown number */}
      <div className="relative flex items-center justify-center w-36 h-36">
        <AnimatePresence mode="wait">
          {count > 0 ? (
            <motion.div
              key={count}
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* Particle burst on entry */}
              <CountdownParticles id={`enter-${count}`} />

              {/* Expanding shockwave ring */}
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-[var(--highlight)]/40"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: [0, 0.6, 0] }}
                exit={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />

              {/* Number — slams down from above with heavy bounce */}
              <motion.span
                className="relative text-7xl font-black"
                style={{
                  fontFamily: 'Sora, sans-serif',
                  color: 'var(--highlight)',
                  textShadow: '0 0 40px var(--glow), 0 0 80px var(--glow)',
                }}
                initial={{ y: -120, opacity: 0, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 80, opacity: 0, scale: 0.4, filter: 'blur(6px)' }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 18,
                  mass: 0.7,
                }}
              >
                {count}
              </motion.span>
            </motion.div>
          ) : (
            <motion.div
              key="go"
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* GO! particle explosion */}
              <CountdownParticles id="go-particles" />

              {/* Explosive shockwave */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: 160,
                  height: 160,
                  border: '2px solid var(--highlight)',
                  boxShadow: '0 0 40px var(--glow), inset 0 0 40px rgba(245,200,66,0.1)',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.6, opacity: [0, 0.7, 0] }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />

              <motion.span
                className="relative text-6xl font-black"
                style={{
                  fontFamily: 'Sora, sans-serif',
                  background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 30px var(--glow))',
                }}
                initial={{ scale: 0.1, opacity: 0, rotate: -15 }}
                animate={{ scale: [0.1, 1.4, 1], opacity: 1, rotate: 0 }}
                transition={{ duration: 0.55, times: [0, 0.45, 1], ease: 'easeOut' }}
              >
                GO!
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress dots — light up one by one */}
      <div className="flex gap-2 mt-8">
        {Array.from({ length: TOTAL_DOTS }).map((_, i) => {
          const active = i < count
          return (
              <motion.div
                key={i}
                className="rounded-full"
                style={{
                  width: 10,
                  height: 10,
                  background: active ? 'var(--highlight)' : 'rgba(255,255,255,0.1)',
                  boxShadow: active ? '0 0 10px var(--glow)' : 'none',
                }}
                animate={active ? { scale: [1, 1.3, 1] } : {}}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            )
          })}
        </div>

      {/* Full-screen golden flash on GO */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, times: [0, 0.15, 1] }}
            style={{ background: 'radial-gradient(ellipse at center, rgba(245,200,66,0.5) 0%, transparent 70%)' }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
