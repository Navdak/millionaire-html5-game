import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Trophy, Settings, Play, MessageCircle, BookOpen, Coins, ArrowRight } from 'lucide-react'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { BottomNav } from '../components/BottomNav'
import { StudioBackground } from '../components/StudioBackground'
import homeStageBackgroundUrl from '../assets/images/home-stage-background.jpg'
import { useProfileStore } from '../game/profileStore'
import { useGameStore } from '../game/gameStore'
import { formatAmount, MILESTONE_AMOUNTS, TOTAL_LEVELS, PRIZE_LADDER } from '../game/prizeLadder'
import { COMMUNITY_URL, LEARN_URL } from '../config/links'
import { useT } from '../i18n/useT'

export function HomeScreen() {
  const navigate = useNavigate()
  const t = useT()
  const { playerName, highestWinnings, highestLevelReached, totalGamesPlayed, totalCorrect, totalQuestions } = useProfileStore()
  const startGame = useGameStore((s) => s.startGame)
  const gamePhase = useGameStore((s) => s.phase)
  const currentLevel = useGameStore((s) => s.currentLevel)
  const currentQuestion = useGameStore((s) => s.currentQuestion)

  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0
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
      icon: <Trophy size={18} />,
      badge: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
      glow: 'var(--glow)',
      iconColor: 'text-black',
      onClick: () => navigate('/leaderboard'),
    },
    {
      label: t.settings,
      sublabel: t.exploreSettingsSub,
      icon: <Settings size={18} />,
      badge: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
      glow: 'rgba(99,102,241,0.35)',
      iconColor: 'text-white',
      onClick: () => navigate('/settings'),
    },
    {
      label: t.community,
      sublabel: t.exploreCommunitySub,
      icon: <MessageCircle size={18} />,
      badge: 'linear-gradient(135deg, #22d3ee, #0891b2)',
      glow: 'rgba(34,211,238,0.3)',
      iconColor: 'text-white',
      href: COMMUNITY_URL,
    },
    {
      label: t.learnSkills,
      sublabel: t.exploreLearnSub,
      icon: <BookOpen size={18} />,
      badge: 'linear-gradient(135deg, #34d399, #059669)',
      glow: 'rgba(52,211,153,0.3)',
      iconColor: 'text-white',
      href: LEARN_URL,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col px-4 pt-2 pb-20 bg-[var(--bg-primary)] max-w-md mx-auto relative z-0 overflow-hidden">
      {/* Stage backdrop — more visible than PlayScreen's; this is the "welcome to the show" moment */}
      <StudioBackground image={homeStageBackgroundUrl} imageOpacity={0.55} imageBlur={1} overlayStrength={0.74} />

      {/* Header */}
      <motion.div
        className="flex items-center justify-between py-3"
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
            <p className="text-[var(--accent-start)] text-xs font-medium">{t.level} {highestLevelReached}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 glass-card rounded-full pl-2 pr-3 py-1.5 border border-[var(--border-subtle)]">
          <Coins size={15} className="text-gold" style={{ color: 'var(--gold-start)' }} />
          <span className="text-gold font-bold text-sm">{formatAmount(highestWinnings)}</span>
        </div>
      </motion.div>

      <motion.div
        className="flex flex-col gap-2.5"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Hero card — the brand moment of this screen */}
        <motion.div
          variants={item}
          className="stage-card rounded-2xl p-4 text-center"
        >
          <div className="flex justify-center mb-1">
            <Logo size={38} />
          </div>
          <h1 className="text-xl font-extrabold text-gold leading-tight" style={{ fontFamily: 'Sora' }}>
            {t.appTitle}
          </h1>
          <p
            className="text-gold text-xs font-semibold mt-0.5 tracking-wide"
            style={{ textShadow: '0 0 18px var(--glow)' }}
          >
            {t.winUpTo(formatAmount(MILESTONE_AMOUNTS[TOTAL_LEVELS]))}
          </p>
          {hasGameInProgress && (
            <motion.button
              onClick={handleContinue}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-2 py-2 px-3 rounded-xl text-left flex items-center justify-between border border-[var(--gold-start)]/20 bg-[var(--gold-start)]/5"
            >
              <span className="text-xs text-[var(--highlight)]">{t.continueGame} · Lvl {currentLevel} — {formatAmount(inProgressAmount)}</span>
              <ArrowRight size={14} className="text-[var(--highlight)]" />
            </motion.button>
          )}
          <Button variant="gold" size="md" fullWidth onClick={handlePlay} className={hasGameInProgress ? 'mt-2' : 'mt-3'}>
            <span className="flex items-center justify-center gap-2">
              <Play size={16} />
              {t.play}
            </span>
          </Button>
        </motion.div>

        {/* Stats strip */}
        <motion.div variants={item} className="glass-card rounded-2xl p-3 grid grid-cols-3 gap-2 text-center border border-[var(--border-subtle)]">
          <div>
            <p className="text-gold text-base font-bold" style={{ textShadow: '0 0 12px var(--glow)' }}>{formatAmount(highestWinnings)}</p>
            <p className="text-[var(--text-muted)] text-[10px]">{t.bestScore}</p>
          </div>
          <div>
            <p className="text-[var(--text-primary)] text-base font-bold">{totalGamesPlayed}</p>
            <p className="text-[var(--text-muted)] text-[10px]">{t.games}</p>
          </div>
          <div>
            <p className="text-[var(--text-primary)] text-base font-bold">{accuracy}%</p>
            <p className="text-[var(--text-muted)] text-[10px]">{t.accuracy}</p>
          </div>
        </motion.div>

        {/* Explore grid */}
        <motion.div variants={item}>
          <p className="text-[var(--text-muted)] text-[10px] uppercase tracking-wider mb-1.5 px-1">{t.explore}</p>
          <div className="grid grid-cols-2 gap-2">
            {exploreTiles.map((tile) =>
              tile.href ? (
                <motion.a
                  key={tile.label}
                  href={tile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <div className="glass-card rounded-xl p-3 flex flex-col gap-1.5 border border-[var(--border-subtle)] h-full relative">
                    <span className="absolute top-2 right-2 text-[var(--text-muted)] opacity-40 text-[10px]">↗</span>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tile.iconColor}`} style={{ background: tile.badge }}>
                      {tile.icon}
                    </div>
                    <div>
                      <p className="text-[var(--text-primary)] font-semibold text-xs">{tile.label}</p>
                      <p className="text-[var(--text-muted)] text-[10px]">{tile.sublabel}</p>
                    </div>
                  </div>
                </motion.a>
              ) : (
                <motion.button
                  key={tile.label}
                  onClick={tile.onClick}
                  className="block text-left w-full"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <div className="glass-card rounded-xl p-3 flex flex-col gap-1.5 border border-[var(--border-subtle)] h-full">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tile.iconColor}`} style={{ background: tile.badge }}>
                      {tile.icon}
                    </div>
                    <div>
                      <p className="text-[var(--text-primary)] font-semibold text-xs">{tile.label}</p>
                      <p className="text-[var(--text-muted)] text-[10px]">{tile.sublabel}</p>
                    </div>
                  </div>
                </motion.button>
              )
            )}
          </div>
        </motion.div>
      </motion.div>

      <BottomNav />
    </div>
  )
}
