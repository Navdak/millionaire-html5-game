import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Trophy, Coins, Frown, Star,
  RotateCcw, Share2, BarChart3, Home,
  CheckCircle2, Target, TrendingUp, TrendingDown,
} from 'lucide-react'
import { useGameStore } from '../game/gameStore'
import { formatAmount } from '../game/prizeLadder'
import { Button } from '../components/Button'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { CountUpAmount } from '../components/CountUpAmount'

function ResultIcon({ isVictory, hasWinnings }: { isVictory: boolean; hasWinnings: boolean }) {
  const icon = isVictory
    ? <Trophy size={36} strokeWidth={1.5} />
    : hasWinnings
      ? <Coins size={36} strokeWidth={1.5} />
      : <Frown size={36} strokeWidth={1.5} />

  const glow = isVictory
    ? '0 0 40px var(--glow), 0 0 80px color-mix(in srgb, var(--gold-start) 15%, transparent)'
    : hasWinnings
      ? '0 0 32px rgba(34,197,94,0.3)'
      : '0 0 32px rgba(239,68,68,0.2)'

  const bg = isVictory
    ? 'linear-gradient(135deg, var(--gold-start), var(--gold-end))'
    : hasWinnings
      ? 'linear-gradient(135deg, #22c55e, #16a34a)'
      : 'linear-gradient(135deg, #ef4444, #b91c1c)'

  return (
    <motion.div
      className="relative flex items-center justify-center"
      initial={{ scale: 0, rotate: -20 }}
      animate={isVictory ? { scale: [0, 1.25, 1], rotate: 0 } : { scale: 1, rotate: 0 }}
      transition={
        isVictory
          ? { duration: 0.7, times: [0, 0.6, 1], ease: 'easeOut', delay: 0.1 }
          : { type: 'spring', stiffness: hasWinnings ? 200 : 130, damping: hasWinnings ? 15 : 18, delay: 0.1 }
      }
    >
      {/* Outer pulse ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 100,
          height: 100,
          border: `1px solid ${isVictory ? 'color-mix(in srgb, var(--gold-start) 30%, transparent)' : hasWinnings ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.2)'}`,
        }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.1, 0.6] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Icon container */}
      <div
        className="rounded-2xl flex items-center justify-center text-black"
        style={{ width: 72, height: 72, background: bg, boxShadow: glow }}
      >
        {icon}
      </div>
    </motion.div>
  )
}

const STATS = (correctAnswers: number, accuracy: number, promotions: number, demotions: number) => [
  { label: 'Correct',  value: correctAnswers, icon: <CheckCircle2 size={14} />, color: 'text-green-400' },
  { label: 'Accuracy', value: `${accuracy}%`, icon: <Target size={14} />,       color: 'text-[var(--highlight)]' },
  { label: 'Promoted', value: promotions,      icon: <TrendingUp size={14} />,   color: 'text-blue-400' },
  { label: 'Demoted',  value: demotions,       icon: <TrendingDown size={14} />, color: 'text-red-400' },
]

export function GameOverScreen() {
  const navigate = useNavigate()
  const {
    phase, finalWinnings, isNewBest, promotions, demotions,
    correctAnswers, totalAnswered, resetGame,
  } = useGameStore()

  const isVictory = phase === 'victory'
  const hasWinnings = finalWinnings > 0
  const accuracy = totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0

  // Confetti is held back a beat so it lands with the title, not the page transition.
  const [confettiActive, setConfettiActive] = useState(false)
  useEffect(() => {
    if (!isVictory) return
    const id = setTimeout(() => setConfettiActive(true), 200)
    return () => clearTimeout(id)
  }, [isVictory])

  const handlePlayAgain = () => {
    resetGame()
    navigate('/play', { replace: true })
  }

  const handleShare = () => {
    const text = `I just won ${formatAmount(finalWinnings)} on Millionaire! Can you beat me? 🏆`
    if (navigator.share) {
      navigator.share({ title: 'Millionaire', text })
    } else {
      navigator.clipboard.writeText(text)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-5 bg-[var(--bg-primary)] max-w-md mx-auto relative overflow-hidden">
      {/* Ambient stage light */}
      <motion.div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: isVictory
            ? 'radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--gold-start) 22%, transparent), transparent 65%)'
            : hasWinnings
              ? 'radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--gold-start) 8%, transparent), transparent 65%)'
              : 'radial-gradient(ellipse at 50% 40%, rgba(239,68,68,0.12), transparent 70%)',
        }}
        initial={{ opacity: 0 }}
        animate={isVictory ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }}
        transition={isVictory ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } : { duration: 1.4 }}
      />

      <ConfettiBurst active={confettiActive} label="" />

      <motion.div
        className="w-full flex flex-col items-center gap-4 relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Result icon */}
        <motion.div
          animate={!isVictory && !hasWinnings ? { x: [0, -5, 4, -2, 0] } : {}}
          transition={{ duration: 0.35, delay: 0.5 }}
        >
          <ResultIcon isVictory={isVictory} hasWinnings={hasWinnings} />
        </motion.div>

        {/* Title + winnings in one clean block */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <h1
            className="text-2xl font-black mb-1"
            style={{
              fontFamily: 'Sora',
              color: isVictory ? 'var(--highlight)' : hasWinnings ? 'var(--text-primary)' : '#f87171',
            }}
          >
            {isVictory ? 'You Won!' : hasWinnings ? 'Game Over' : 'Better Luck Next Time'}
          </h1>
          {hasWinnings ? (
            <CountUpAmount
              amount={finalWinnings}
              formatter={formatAmount}
              durationMs={isVictory ? 1400 : 1000}
              delayMs={350}
              className="block font-black text-gold text-4xl"
              key={`${finalWinnings}-${isVictory}`}
            />
          ) : (
            <p className="text-[var(--text-muted)] text-sm">Don't give up — you'll get it next time.</p>
          )}
          {isNewBest && (
            <motion.div
              className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-[var(--highlight)]/15 border border-[var(--highlight)]/30 text-[var(--highlight)] text-xs font-semibold"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: 3, duration: 0.4 }}
            >
              <Star size={11} fill="currentColor" />
              New Best
            </motion.div>
          )}
        </motion.div>

        {/* Stats — 2x2 grid, cleaner */}
        <motion.div
          className="grid grid-cols-2 gap-2 w-full"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: isVictory ? 1.6 : 1.2 }}
        >
          {STATS(correctAnswers, accuracy, promotions, demotions).map(({ label, value, icon, color }) => (
            <div key={label} className="glass-card rounded-xl p-3 flex items-center gap-3">
              <span className={color}>{icon}</span>
              <div>
                <p className="text-[var(--text-primary)] text-lg font-bold leading-none">{value}</p>
                <p className="text-[var(--text-muted)] text-[10px]">{label}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div
          className="flex flex-col gap-2 w-full mt-1"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: isVictory ? 1.75 : 1.35 }}
        >
          <Button variant="gold" size="md" fullWidth onClick={handlePlayAgain} className="mb-1">
            <RotateCcw size={16} />
            Play Again
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={handleShare}>
              <Share2 size={14} />
              Share
            </Button>
            <Button variant="outline" fullWidth onClick={() => navigate('/leaderboard')}>
              <BarChart3 size={14} />
              Leaderboard
            </Button>
          </div>
          <Button variant="ghost" size="sm" fullWidth onClick={() => navigate('/home')}>
            <Home size={14} />
            Home
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}
