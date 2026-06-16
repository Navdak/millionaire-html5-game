import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Logo } from '../components/Logo'
import { StudioBackground } from '../components/StudioBackground'
import { useProfileStore } from '../game/profileStore'

export function SplashScreen() {
  const navigate = useNavigate()
  const isProfileSet = useProfileStore((s) => s.isProfileSet)
  const [showFlash, setShowFlash] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      navigate(isProfileSet ? '/home' : '/setup', { replace: true })
    }, 2200)
    return () => clearTimeout(t)
  }, [isProfileSet, navigate])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] relative z-0 overflow-hidden">
      <StudioBackground />

      {/* Curtain-up spotlight flash — the very first thing the player sees */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, times: [0, 0.2, 1] }}
            onAnimationComplete={() => setShowFlash(false)}
            style={{
              background: 'radial-gradient(ellipse at center, color-mix(in srgb, var(--gold-start) 40%, transparent) 0%, transparent 70%)',
            }}
          />
        )}
      </AnimatePresence>

      <motion.div
        className="relative z-10 flex flex-col items-center gap-4"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Logo */}
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <Logo size={76} animated />
        </motion.div>

        <motion.h1
          className="text-5xl font-extrabold tracking-tight text-gold"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          style={{ fontFamily: 'Sora, sans-serif', textShadow: '0 0 40px var(--glow)' }}
        >
          Millionaire
        </motion.h1>

        <motion.p
          className="text-[var(--text-muted)] text-sm tracking-wider uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          How far can you go?
        </motion.p>

        <motion.div
          className="mt-6 flex gap-1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-[var(--gold-start)]"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
