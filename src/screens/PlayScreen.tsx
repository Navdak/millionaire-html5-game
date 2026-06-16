import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Lightbulb, AlertTriangle, Bot, BarChart3, Trophy } from 'lucide-react'
import { useGameStore } from '../game/gameStore'
import { useSettingsStore, TIMER_SECONDS } from '../game/settingsStore'
import { useProfileStore } from '../game/profileStore'
import { getFiftyFiftyRemovals, getAiSuggestion, getAudiencePoll, type AiSuggestion, type AudiencePoll } from '../game/lifelines'
import { formatAmount, PRIZE_LADDER, TOTAL_QUESTIONS } from '../game/prizeLadder'
import { AnswerOption } from '../components/AnswerOption'
import { LifelineButton } from '../components/LifelineButton'
import { TimerRing } from '../components/TimerRing'
import { PrizeLadder } from '../components/PrizeLadder'
import { Modal } from '../components/Modal'
import { Button } from '../components/Button'
import { AdGate } from '../components/AdGate'
import { WrongAnswerModal } from '../components/WrongAnswerModal'
import { ReplayAnimation } from '../components/ReplayAnimation'
import { QuestionReveal } from '../components/QuestionReveal'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { CountUpAmount } from '../components/CountUpAmount'
import { CompactLadder } from '../components/CompactLadder'
import { StudioBackground } from '../components/StudioBackground'
import stageBackgroundUrl from '../assets/images/stage-background.jpg'
import { useTimer } from '../hooks/useTimer'
import { useSound, useMusic, useTension, playVictoryFanfare } from '../hooks/useSound'
import { useT } from '../i18n/useT'
import type { GameResult } from '../game/profileStore'

export function PlayScreen() {
  const navigate = useNavigate()
  const t = useT()
  const { play } = useSound()
  const { startMusic, stopMusic } = useMusic()
  const { startTension, stopTension } = useTension()
  const difficulty = useSettingsStore((s) => s.difficulty)
  const showHints = useSettingsStore((s) => s.showHints)
  const totalSeconds = TIMER_SECONDS[difficulty]
  const recordResult = useProfileStore((s) => s.recordResult)
  const playerName = useProfileStore((s) => s.playerName)
  const country = useProfileStore((s) => s.country)
  const setNewBest = useGameStore((s) => s.setNewBest)

  const {
    phase, currentQuestion, levelQuestionIndex, currentLevel, peakLevel,
    levelQuestions, bankedAmount, lifelines, selectedOption, answerConfirmed,
    promotions, demotions, correctAnswers, totalAnswered, categoryBreakdown,
    finalWinnings,
    selectOption, confirmAnswer, continueAfterReveal, bankAndQuit,
    continueToNextLevel, switchQuestion, useLifeline, resetGame, timeExpired, retryQuestion,
  } = useGameStore()

  const [showLadder, setShowLadder] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)
  const [showAdGate, setShowAdGate] = useState(false)
  const [showSecondChanceAd, setShowSecondChanceAd] = useState(false)
  const [showWrongModal, setShowWrongModal] = useState(false)
  const [showReplay, setShowReplay] = useState(false)
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([])
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null)
  const [audiencePoll, setAudiencePoll] = useState<AudiencePoll | null>(null)
  const [showAiModal, setShowAiModal] = useState(false)
  const [showPollModal, setShowPollModal] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const wrongModalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const question = levelQuestions[levelQuestionIndex]
  const isPlaying = phase === 'playing'

  const isCorrectAnswer =
    phase === 'answer-revealed' &&
    selectedOption !== null &&
    question != null &&
    selectedOption === question.correctIndex

  const { timeLeft, reset: resetTimer } = useTimer(
    totalSeconds,
    () => {
      if (selectedOption !== null) {
        confirmAnswer()
      } else {
        timeExpired()
      }
    },
    isPlaying && !answerConfirmed && !!question
  )

  // Start background music when gameplay begins; stop when screen unmounts
  useEffect(() => {
    startMusic()
    return () => stopMusic()
  }, [])

  // Tension heartbeat — starts when playing, stops when answered
  useEffect(() => {
    if (isPlaying && !answerConfirmed && question) {
      startTension(timeLeft / totalSeconds)
    } else {
      stopTension()
    }
    return () => stopTension()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, answerConfirmed])

  // Victory fanfare
  useEffect(() => {
    if (phase === 'victory') {
      stopTension()
      playVictoryFanfare()
    }
  }, [phase])

  // Milestone confetti celebration
  useEffect(() => {
    if (phase === 'milestone') {
      setShowConfetti(true)
    }
  }, [phase])

  // Reset timer + local state when question changes
  useEffect(() => {
    resetTimer()
    setEliminatedOptions([])
    setAiSuggestion(null)
    setAudiencePoll(null)
  }, [currentQuestion, levelQuestionIndex])

  // Show wrong answer modal after a short reveal delay
  useEffect(() => {
    if (wrongModalTimerRef.current) clearTimeout(wrongModalTimerRef.current)

    if (phase === 'answer-revealed' && question) {
      const wrong = selectedOption === null || selectedOption !== question.correctIndex
      if (wrong) {
        wrongModalTimerRef.current = setTimeout(() => setShowWrongModal(true), 900)
      }
    } else {
      setShowWrongModal(false)
    }

    return () => {
      if (wrongModalTimerRef.current) clearTimeout(wrongModalTimerRef.current)
    }
  }, [phase])

  // Navigate after game ends
  useEffect(() => {
    if (phase === 'game-over' || phase === 'victory') {
      const result: GameResult = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        playerName,
        country,
        winnings: finalWinnings,
        questionsAnswered: totalAnswered,
        correctAnswers,
        promotions,
        demotions,
        levelReached: peakLevel,
        categoryBreakdown,
      }
      const isNewBest = recordResult(result)
      setNewBest(isNewBest)
      navigate('/game-over', { replace: true })
    }
  }, [phase])

  const handleSelectOption = (i: number) => {
    if (eliminatedOptions.includes(i)) return
    play('select')
    selectOption(i)
  }

  const handleConfirm = () => {
    play('reveal')
    confirmAnswer()
  }

  const handleContinue = () => {
    continueAfterReveal()
  }

  // ── Second chance flow ──
  const handleWatchSecondChanceAd = () => {
    setShowWrongModal(false)
    setShowSecondChanceAd(true)
  }

  const handleGiveUp = () => {
    setShowWrongModal(false)
    continueAfterReveal()
  }

  const handleSecondChanceAdReward = () => {
    setShowSecondChanceAd(false)
    setShowReplay(true)
  }

  const handleReplayComplete = () => {
    retryQuestion()
    resetTimer()
    setEliminatedOptions([])
    setAiSuggestion(null)
    setAudiencePoll(null)
    setShowReplay(false)
  }

  // ── Lifelines ──
  const handleFiftyFifty = () => {
    if (lifelines['fifty-fifty'] || !question) return
    play('lifeline')
    const removed = getFiftyFiftyRemovals(question.correctIndex)
    setEliminatedOptions(removed)
    useLifeline('fifty-fifty')
    if (removed.includes(selectedOption ?? -1)) selectOption(-1 as any)
  }

  const handleAskAi = () => {
    if (lifelines['ask-ai'] || !question) return
    play('lifeline')
    const suggestion = getAiSuggestion(question.correctIndex)
    setAiSuggestion(suggestion)
    useLifeline('ask-ai')
    setShowAiModal(true)
  }

  const handleAudiencePoll = () => {
    if (lifelines['audience-poll'] || !question) return
    play('lifeline')
    const poll = getAudiencePoll(question.correctIndex)
    setAudiencePoll(poll)
    useLifeline('audience-poll')
    setShowPollModal(true)
  }

  const handleSwitchQuestion = () => {
    if (lifelines['switch-question']) return
    setShowAdGate(true)
  }

  const handleAdReward = () => {
    switchQuestion()
    setEliminatedOptions([])
    setAiSuggestion(null)
    setAudiencePoll(null)
  }

  const handleQuitConfirmed = () => {
    resetGame()
    navigate('/home', { replace: true })
  }

  if (!question || (phase !== 'playing' && phase !== 'answer-revealed' && phase !== 'milestone')) {
    return null
  }

  const currentAmount = PRIZE_LADDER[currentQuestion - 1]?.amount ?? 0

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] max-w-lg mx-auto relative z-0 overflow-hidden">
      <StudioBackground image={stageBackgroundUrl} imageOpacity={0.22} imageBlur={3} overlayStrength={0.88} />
      {/* Main content column */}
      <div className="flex-1 flex flex-col min-w-0">
      {/* Top bar — clean three-zone: progress | prize | level+timer */}
      <div className="flex items-center px-4 pt-2 pb-1.5">
        {/* Left zone: exit + question progress */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            onClick={() => setShowExitModal(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            className="btn-tactile-outline w-8 h-8 rounded-lg glass-card flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Exit game"
          >
            <X size={14} />
          </motion.button>
          <div>
            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider leading-none">
              {t.questionOf(currentQuestion, TOTAL_QUESTIONS)}
            </p>
          </div>
        </div>

        {/* Center: prize — the focal point */}
        <button
          onClick={() => setShowLadder(true)}
          className="mx-auto"
          aria-label={`Current prize ${formatAmount(currentAmount)} — tap to view prize ladder`}
        >
          <span
            className="text-xl font-black text-gold tracking-tight"
            style={{ fontFamily: 'Sora, sans-serif' }}
          >
            {formatAmount(currentAmount)}
          </span>
        </button>

        {/* Right zone: level badge + timer */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-semibold text-[var(--text-secondary)] bg-[var(--bg-card)] px-2 py-1 rounded-full border border-[var(--border-subtle)] whitespace-nowrap">
            Lvl {currentLevel} · {currentLevel <= 2 ? t.easy : currentLevel <= 5 ? t.medium : currentLevel <= 8 ? t.hard : t.expert}
          </span>
          {isPlaying && !answerConfirmed && (
            <TimerRing timeLeft={timeLeft} totalSeconds={totalSeconds} size={40} />
          )}
        </div>
      </div>

      {/* Question reveal — typewriter + staggered answers */}
      <QuestionReveal
        question={question.question}
        category={question.category}
        questionId={question.id}
      >
        {question.options.map((opt, i) => (
          <AnswerOption
            key={`${question.id}-${i}`}
            index={i}
            text={opt}
            selected={selectedOption === i}
            confirmed={answerConfirmed}
            correct={i === question.correctIndex}
            eliminated={eliminatedOptions.includes(i)}
            onSelect={() => handleSelectOption(i)}
            onConfirm={handleConfirm}
          />
        ))}
      </QuestionReveal>

      {/* Fun-fact reveal — slides up as a fixed bottom overlay */}
      <AnimatePresence>
        {phase === 'answer-revealed' && isCorrectAnswer && (
          <>
            {/* subtle backdrop */}
            <motion.div
              className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-40 flex flex-col max-w-lg mx-auto px-4 pb-8"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <div
                className="glass-card rounded-2xl p-5 border border-[var(--highlight)]/30 shadow-[0_-4px_32px_rgba(245,200,66,0.12)]"
                style={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.94), rgba(8,6,26,0.98))' }}
              >
                {/* Drag handle */}
                <div className="flex justify-center mb-3">
                  <div className="w-8 h-1 rounded-full bg-white/15" />
                </div>

                {showHints && (
                  <>
                    <p className="text-xs text-[var(--highlight)] font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Lightbulb size={14} />
                      {t.didYouKnow}
                    </p>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4">
                      {question.funFact}
                    </p>
                  </>
                )}
                <Button variant="gold" fullWidth onClick={handleContinue}>
                  {t.continueBtn} →
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Lifelines */}
      <div className="flex justify-center gap-2 px-4 mt-auto pb-3">
        <LifelineButton id="fifty-fifty" used={lifelines['fifty-fifty']} onClick={handleFiftyFifty} disabled={phase !== 'playing' || answerConfirmed} />
        <LifelineButton id="ask-ai" used={lifelines['ask-ai']} onClick={handleAskAi} disabled={phase !== 'playing' || answerConfirmed} />
        <LifelineButton id="audience-poll" used={lifelines['audience-poll']} onClick={handleAudiencePoll} disabled={phase !== 'playing' || answerConfirmed} />
        <LifelineButton id="switch-question" used={lifelines['switch-question']} onClick={handleSwitchQuestion} disabled={phase !== 'playing' || answerConfirmed} />
      </div>
      </div>{/* end main content column */}

      {/* Compact ladder sidebar — hidden on phone-width viewports so it never
          squeezes the question column; full ladder stays reachable via the prize marquee tap */}
      <div className="hidden sm:block shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)]/20">
        <CompactLadder
          currentQuestion={currentQuestion}
          currentLevel={currentLevel}
          onClick={() => setShowLadder(true)}
        />
      </div>

      {/* Milestone modal */}
      <Modal
        open={phase === 'milestone'}
        title={<span className="flex items-center gap-2"><Trophy size={20} className="text-gold" />{t.levelComplete}</span>}
        panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.92), rgba(8,6,26,0.98))' }}
      >
        <div className="text-center flex flex-col gap-4">
          <p className="text-[var(--text-secondary)]">
            {t.level} <strong className="text-[var(--text-primary)]">{currentLevel}</strong>
          </p>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[var(--text-muted)] mb-1">{t.youCanBank}</p>
            <CountUpAmount
              key={currentQuestion}
              amount={PRIZE_LADDER[currentQuestion - 1]?.amount ?? 0}
              formatter={formatAmount}
              className="block text-3xl font-black text-gold"
            />
          </div>
          {currentLevel < 10 && (
            <p className="text-xs text-[var(--text-muted)] bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-lg">
              <AlertTriangle size={13} className="inline mr-1 shrink-0" />{t.wrongAnswerWarning}
            </p>
          )}
          <div className="flex flex-col gap-2 mt-1">
            <Button variant="gold" fullWidth onClick={continueToNextLevel}>
              {t.continueToLevel(currentLevel + 1)}
            </Button>
            <Button variant="outline" fullWidth onClick={bankAndQuit}>
              {t.walkAway} · {formatAmount(PRIZE_LADDER[currentQuestion - 1]?.amount ?? 0)}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Prize ladder */}
      <Modal
        open={showLadder}
        onClose={() => setShowLadder(false)}
        title={t.prizeLadder}
        panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.92), rgba(8,6,26,0.98))' }}
      >
        <PrizeLadder currentQuestion={currentQuestion} currentLevel={currentLevel} bankedAmount={bankedAmount} />
        <Button variant="outline" fullWidth onClick={() => setShowLadder(false)} className="mt-4">{t.close}</Button>
      </Modal>

      {/* Exit confirmation */}
      <Modal
        open={showExitModal}
        onClose={() => setShowExitModal(false)}
        panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.92), rgba(8,6,26,0.98))' }}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          {/* Warning icon */}
          <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <AlertTriangle size={22} className="text-red-400" />
          </div>

          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)] mb-0.5" style={{ fontFamily: 'Sora' }}>
              {t.quitGame}
            </h3>
            <p className="text-[var(--text-secondary)] text-xs">
              {t.areYouSureQuit}
            </p>
            {bankedAmount > 0 && (
              <p className="mt-1.5 text-xs font-semibold text-[var(--highlight)]">
                You'll forfeit {formatAmount(bankedAmount)}
              </p>
            )}
          </div>

          <div className="flex gap-2 w-full">
            <Button variant="ghost" size="sm" fullWidth onClick={() => setShowExitModal(false)}>
              {t.keepPlaying}
            </Button>
            <Button variant="danger" size="sm" fullWidth onClick={handleQuitConfirmed}>
              {t.quit}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Ask AI modal */}
      <Modal open={showAiModal} onClose={() => setShowAiModal(false)} title={<span className="flex items-center gap-2"><Bot size={18} />{t.aiSuggestion}</span>} panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.92), rgba(8,6,26,0.98))' }}>
        {aiSuggestion && question && (
          <div className="flex flex-col gap-3">
            <p className="text-[var(--text-secondary)] text-sm">{aiSuggestion.reasoning}</p>
            <div className="glass-card rounded-xl p-4 border border-[var(--highlight)]/30">
              <p className="text-xs text-[var(--text-muted)] mb-1">{t.aiSuggests}</p>
              <p className="text-[var(--text-primary)] font-semibold">
                {String.fromCharCode(65 + aiSuggestion.suggestedIndex)}:{' '}
                {question.options[aiSuggestion.suggestedIndex]}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--gold-start)] to-[var(--gold-end)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${aiSuggestion.confidence}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
                <span className="text-xs text-[var(--highlight)] font-bold">{aiSuggestion.confidence}%</span>
              </div>
            </div>
            <Button variant="outline" fullWidth onClick={() => setShowAiModal(false)}>{t.gotIt}</Button>
          </div>
        )}
      </Modal>

      {/* Audience poll modal */}
      <Modal open={showPollModal} onClose={() => setShowPollModal(false)} title={<span className="flex items-center gap-2"><BarChart3 size={18} />{t.audiencePollTitle}</span>} panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.92), rgba(8,6,26,0.98))' }}>
        {audiencePoll && question && (
          <div className="flex flex-col gap-3">
            <p className="text-[var(--text-muted)] text-xs">{t.audienceVoters}</p>
            {question.options.map((_opt, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-[var(--text-muted)] text-sm w-5 font-bold">{String.fromCharCode(65 + i)}</span>
                <div className="flex-1 h-6 rounded-lg bg-[var(--bg-card)] overflow-hidden border border-[var(--border-subtle)]">
                  <motion.div
                    className="h-full flex items-center pl-2 text-xs font-bold rounded-lg"
                    style={{ background: 'linear-gradient(90deg, var(--gold-start), var(--gold-end))', color: 'black' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${audiencePoll.percentages[i]}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                  >
                    {audiencePoll.percentages[i]}%
                  </motion.div>
                </div>
              </div>
            ))}
            <Button variant="outline" fullWidth onClick={() => setShowPollModal(false)} className="mt-2">{t.gotIt}</Button>
          </div>
        )}
      </Modal>

      {/* Switch-question ad gate */}
      <AdGate
        open={showAdGate}
        onReward={handleAdReward}
        onClose={() => setShowAdGate(false)}
      />

      {/* Second-chance ad gate (wrong answer) */}
      <AdGate
        open={showSecondChanceAd}
        onReward={handleSecondChanceAdReward}
        onClose={() => { setShowSecondChanceAd(false); setShowWrongModal(true) }}
      />

      {/* Wrong answer modal */}
      <WrongAnswerModal
        open={showWrongModal}
        correctAnswer={question?.options[question?.correctIndex]}
        yourAnswer={selectedOption !== null && selectedOption !== undefined ? question?.options[selectedOption] : undefined}
        bankedAmount={bankedAmount}
        onWatchAd={handleWatchSecondChanceAd}
        onGiveUp={handleGiveUp}
      />

      {/* Replay animation */}
      <ReplayAnimation
        open={showReplay}
        questionNumber={currentQuestion}
        onComplete={handleReplayComplete}
      />

      {/* Milestone confetti celebration */}
      <ConfettiBurst
        active={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />
    </div>
  )
}
