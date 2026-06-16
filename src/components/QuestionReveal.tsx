import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TypewriterText } from './TypewriterText'

interface Props {
  question: string
  category: string
  questionId: string
  children: React.ReactNode
  className?: string
}

export function QuestionReveal({ question, category, questionId, children, className = '' }: Props) {
  const [typingDone, setTypingDone] = useState(false)
  const [showFlash, setShowFlash] = useState(true)

  const handleTypingComplete = useCallback(() => {
    setTypingDone(true)
  }, [])

  // Reset on question change
  const key = questionId

  return (
    <AnimatePresence mode="wait">
      <motion.div key={key} className={className}>
        {/* Spotlight flash on new question */}
        <AnimatePresence>
          {showFlash && (
            <motion.div
              className="absolute inset-0 pointer-events-none z-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.4, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, times: [0, 0.15, 1] }}
              onAnimationComplete={() => setShowFlash(false)}
              style={{
                background: 'radial-gradient(ellipse at center, color-mix(in srgb, var(--gold-start) 30%, transparent) 0%, transparent 70%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Category badge */}
        <motion.div
          className="px-4 pb-1"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
        >
          <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] bg-[var(--bg-card)] px-3 py-1 rounded-full border border-[var(--border-subtle)]">
            {category}
          </span>
        </motion.div>

        {/* Question card — the hero of the screen */}
        <motion.div
          className="mx-4 mt-4 mb-3 stage-card rounded-2xl p-4 min-h-[90px] flex items-start relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Inner shimmer sweep */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ duration: 1.2, delay: 0.15, ease: 'easeInOut' }}
            style={{
              background: 'linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--gold-start) 6%, transparent) 40%, color-mix(in srgb, var(--gold-start) 10%, transparent) 50%, color-mix(in srgb, var(--gold-start) 6%, transparent) 60%, transparent 100%)',
            }}
          />

          <motion.p
            className="text-[var(--text-primary)] text-xl font-semibold leading-relaxed relative z-10 w-full break-words"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.2 }}
          >
            <TypewriterText
              text={question}
              speed={25}
              onComplete={handleTypingComplete}
            />
          </motion.p>
        </motion.div>

        {/* Answer options stagger in after typing */}
        <motion.div
          className="px-4 flex flex-col gap-2"
          initial="hidden"
          animate={typingDone ? 'visible' : 'hidden'}
          variants={{
            visible: { transition: { staggerChildren: 0.09, delayChildren: 0.3 } },
            hidden: {},
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
