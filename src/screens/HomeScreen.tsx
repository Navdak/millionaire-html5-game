import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Trophy, Settings, Play, MessageCircle, BookOpen, Coins, ArrowRight } from 'lucide-react'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { BottomNav } from '../components/BottomNav'
import { useProfileStore } from '../game/profileStore'
import { useGameStore } from '../game/gameStore'
import { formatAmount, MILESTONE_AMOUNTS, TOTAL_LEVELS, PRIZE_LADDER } from '../game/prizeLadder'
import { COMMUNITY_URL, LEARN_URL } from '../config/links'
import { useT } from '../i18n/useT'

export function HomeScreen() {
  const navigate = useNavigate()
  const t = useT()
  const { playerName, highestWinnings, totalGamesPlayed, totalCorrect, totalQuestions } = useProfileStore()
  const startGame = useGameStore((s) => s.startGame)
  const gamePhase = useGameStore((s) => s.phase)
  const currentLevel = useGameStore((s) => s.currentLevel)
  const currentQuestion = useGameStore((s) => s.currentQuestion)

  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0
  const playerLevel = Math.max(1, Math.floor(totalGamesPlayed / 3) + 1)
  const hasGameInProgress = gamePhase !== 'idle'
  const inProgressAmount = PRIZE_LADDER[currentQuestion - 1]?.amount ?? 0

  const handlePlay = () => {
    startGame()
    navigate('/play')
  }

  const handleContinue = () => navigate('/play')

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  }
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
  }

  const exploreTiles = [
    {
      label: t.leaderboard,
      sublabel: t.exploreLeaderboardSub,
      icon: <Trophy size={20} />,
      badge: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
      iconColor: 'text-black',
      onClick: () => navigate('/leaderboard'),
    },
    {
      label: t.settings,
      sublabel: t.exploreSettingsSub,
      icon: <Settings size={20} />,
      badge: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
      iconColor: 'text-white',
      onClick: () => navigate('/settings'),
    },
    {
      label: t.community,
      sublabel: t.exploreCommunitySub,
      icon: <MessageCircle size={20} />,
      badge: 'linear-gradient(135deg, #22d3ee, #0891b2)',
      iconColor: 'text-white',
      href: COMMUNITY_URL,
    },
    {
      label: t.learnSkills,
      sublabel: t.exploreLearnSub,
      icon: <BookOpen size={20} />,
      badge: 'linear-gradient(135deg, #34d399, #059669)',
      iconColor: 'text-white',
      href: LEARN_URL,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col p-5 pb-28 bg-[var(--bg-primary)] max-w-md mx-auto">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between pt-4 pb-6"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl font-bold text-black"
            style={{ background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))' }}
          >
            {playerName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-[var(--text-primary)] font-semibold leading-tight">{playerName}</p>
            <p className="text-[var(--accent-start)] text-xs font-medium">{t.level} {playerLevel}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 glass-card rounded-full pl-2 pr-3 py-1.5 border border-[var(--border-subtle)]">
          <Coins size={15} className="text-gold" style={{ color: 'var(--gold-start)' }} />
          <span className="text-gold font-bold text-sm">{formatAmount(highestWinnings)}</span>
        </div>
      </motion.div>

      <motion.div
        className="flex flex-col gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Hero card */}
        <motion.div
          variants={item}
          className="glass-card rounded-2xl p-6 text-center border border-[var(--accent-start)]/20 shadow-[0_4px_28px_rgba(139,92,246,0.14)]"
        >
          <div className="flex justify-center mb-2">
            <Logo size={44} />
          </div>
          <h1 className="text-2xl font-extrabold text-gold leading-tight" style={{ fontFamily: 'Sora' }}>
            {t.appTitle}
          </h1>
          <p className="text-[var(--text-muted)] text-xs mt-1 uppercase tracking-wider">
            {t.winUpTo(formatAmount(MILESTONE_AMOUNTS[TOTAL_LEVELS]))}
          </p>
          <Button variant="gold" size="lg" fullWidth onClick={handlePlay} className="glow text-lg py-4 mt-4">
            <span className="flex items-center justify-center gap-2">
              <Play size={18} />
              {t.play}
            </span>
          </Button>
        </motion.div>

        {/* Continue game card */}
        {hasGameInProgress && (
          <motion.button
            variants={item}
            onClick={handleContinue}
            className="glass-card rounded-2xl p-4 flex items-center justify-between border border-[var(--border-subtle)] text-left"
          >
            <div>
              <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider">{t.continueGame}</p>
              <p className="text-[var(--text-primary)] font-semibold text-sm mt-0.5">
                {t.level} {currentLevel} · <span className="text-gold">{formatAmount(inProgressAmount)}</span>
              </p>
            </div>
            <span className="flex items-center gap-1 text-[var(--accent-start)] text-sm font-semibold">
              {t.continueBtn} <ArrowRight size={15} />
            </span>
          </motion.button>
        )}

        {/* Stats strip */}
        <motion.div variants={item} className="glass-card rounded-2xl p-4 grid grid-cols-3 gap-3 text-center border border-[var(--border-subtle)]">
          <div>
            <p className="text-gold text-lg font-bold">{formatAmount(highestWinnings)}</p>
            <p className="text-[var(--text-muted)] text-xs">{t.bestScore}</p>
          </div>
          <div>
            <p className="text-[var(--text-primary)] text-lg font-bold">{totalGamesPlayed}</p>
            <p className="text-[var(--text-muted)] text-xs">{t.games}</p>
          </div>
          <div>
            <p className="text-[var(--text-primary)] text-lg font-bold">{accuracy}%</p>
            <p className="text-[var(--text-muted)] text-xs">{t.accuracy}</p>
          </div>
        </motion.div>

        {/* Explore grid */}
        <motion.div variants={item}>
          <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2 px-1">{t.explore}</p>
          <div className="grid grid-cols-2 gap-3">
            {exploreTiles.map((tile) =>
              tile.href ? (
                <a key={tile.label} href={tile.href} target="_blank" rel="noopener noreferrer" className="block">
                  <div className="glass-card rounded-2xl p-4 flex flex-col gap-2 border border-[var(--border-subtle)] h-full">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tile.iconColor}`} style={{ background: tile.badge }}>
                      {tile.icon}
                    </div>
                    <div>
                      <p className="text-[var(--text-primary)] font-semibold text-sm">{tile.label}</p>
                      <p className="text-[var(--text-muted)] text-xs">{tile.sublabel}</p>
                    </div>
                  </div>
                </a>
              ) : (
                <button key={tile.label} onClick={tile.onClick} className="block text-left">
                  <div className="glass-card rounded-2xl p-4 flex flex-col gap-2 border border-[var(--border-subtle)] h-full">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tile.iconColor}`} style={{ background: tile.badge }}>
                      {tile.icon}
                    </div>
                    <div>
                      <p className="text-[var(--text-primary)] font-semibold text-sm">{tile.label}</p>
                      <p className="text-[var(--text-muted)] text-xs">{tile.sublabel}</p>
                    </div>
                  </div>
                </button>
              )
            )}
          </div>
        </motion.div>
      </motion.div>

      <p className="text-center text-[var(--text-muted)] text-xs pt-6">
        {t.version} · {t.appTitle}
      </p>

      <BottomNav />
    </div>
  )
}
