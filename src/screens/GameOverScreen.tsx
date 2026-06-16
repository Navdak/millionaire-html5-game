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

function ResultIcon({ isVictory, hasWinnings }: { isVictory: boolean; hasWinnings: boolean }) {
  const icon = isVictory
    ? <Trophy size={48} strokeWidth={1.5} />
    : hasWinnings
      ? <Coins size={48} strokeWidth={1.5} />
      : <Frown size={48} strokeWidth={1.5} />

  const glow = isVictory
    ? '0 0 40px var(--glow), 0 0 80px rgba(245,200,66,0.15)'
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
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
    >
      {/* Outer pulse ring */}
      <motion.div
        className="absolute w-36 h-36 rounded-full"
        style={{ border: `1px solid ${isVictory ? 'rgba(245,200,66,0.3)' : hasWinnings ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.2)'}` }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.1, 0.6] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Icon container */}
      <div
        className="w-24 h-24 rounded-3xl flex items-center justify-center text-black"
        style={{ background: bg, boxShadow: glow }}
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
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--bg-primary)] max-w-md mx-auto">
      <motion.div
        className="w-full flex flex-col items-center gap-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Main result icon */}
        <ResultIcon isVictory={isVictory} hasWinnings={hasWinnings} />

        {/* Title */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-3xl font-black text-gold" style={{ fontFamily: 'Sora' }}>
            {isVictory ? 'You Won!' : hasWinnings ? 'Game Over' : 'Better Luck Next Time!'}
          </h1>
          {isNewBest && (
            <motion.div
              className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-[var(--highlight)]/20 border border-[var(--highlight)]/40 text-[var(--highlight)] text-sm font-semibold"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: 3, duration: 0.4 }}
            >
              <Star size={13} fill="currentColor" />
              New Personal Best!
            </motion.div>
          )}
        </motion.div>

        {/* Winnings card */}
        <motion.div
          className="glass-card rounded-2xl p-6 w-full text-center shadow-2xl"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-[var(--text-muted)] text-sm uppercase tracking-widest mb-2">
            {isVictory ? 'Total Winnings' : 'You Walk Away With'}
          </p>
          <p className="text-5xl font-black text-gold" style={{ fontFamily: 'Sora' }}>
            {formatAmount(finalWinnings)}
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-4 gap-3 w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {STATS(correctAnswers, accuracy, promotions, demotions).map(({ label, value, icon, color }) => (
            <div key={label} className="glass-card rounded-xl p-3 text-center flex flex-col items-center gap-1">
              <span className={color}>{icon}</span>
              <p className="text-[var(--text-primary)] text-lg font-bold leading-none">{value}</p>
              <p className="text-[var(--text-muted)] text-xs">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div
          className="flex flex-col gap-3 w-full mt-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button variant="gold" size="lg" fullWidth onClick={handlePlayAgain}>
            <RotateCcw size={18} />
            Play Again
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" fullWidth onClick={handleShare}>
              <Share2 size={16} />
              Share
            </Button>
            <Button variant="outline" fullWidth onClick={() => navigate('/leaderboard')}>
              <BarChart3 size={16} />
              Leaderboard
            </Button>
          </div>
          <Button variant="ghost" fullWidth onClick={() => navigate('/home')}>
            <Home size={16} />
            Home
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}
