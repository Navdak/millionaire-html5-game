import { create } from 'zustand'
import { QuestionEngine, type Question, type Difficulty } from './questionEngine'
import { DEFAULT_LIFELINES, type LifelineState } from './lifelines'
import { DEMOTION_BANK, MILESTONE_AMOUNTS, QUESTIONS_PER_LEVEL, TOTAL_LEVELS, levelStartQuestion, type GameLevel } from './prizeLadder'

function levelDifficulty(level: number): Difficulty {
  if (level <= 2) return 'easy'
  if (level <= 5) return 'medium'
  if (level <= 8) return 'hard'
  return 'expert'
}

export type GamePhase =
  | 'idle'
  | 'get-ready'
  | 'playing'
  | 'answer-revealed'
  | 'milestone'
  | 'level-up'
  | 'game-over'
  | 'victory'

interface GameState {
  phase: GamePhase
  currentQuestion: number
  levelQuestionIndex: number
  currentLevel: GameLevel
  peakLevel: GameLevel
  levelQuestions: Question[]
  bankedAmount: number
  lifelines: LifelineState
  promotions: number
  demotions: number
  correctAnswers: number
  totalAnswered: number
  selectedOption: number | null
  answerConfirmed: boolean
  categoryBreakdown: Record<string, { correct: number; total: number }>
  engine: QuestionEngine | null
  isNewBest: boolean
  finalWinnings: number

  startGame: () => void
  selectOption: (index: number) => void
  confirmAnswer: () => void
  timeExpired: () => void
  continueAfterReveal: () => void
  bankAndQuit: () => void
  continueToNextLevel: () => void
  switchQuestion: () => void
  retryQuestion: () => void
  resetGame: () => void
  setNewBest: (v: boolean) => void
  useLifeline: (id: keyof LifelineState) => void
  setPhase: (p: GamePhase) => void
}

function freshLifelines(): LifelineState {
  return { ...DEFAULT_LIFELINES }
}

export const useGameStore = create<GameState>()((set, get) => ({
  phase: 'idle',
  currentQuestion: 1,
  levelQuestionIndex: 0,
  currentLevel: 1,
  peakLevel: 1,
  levelQuestions: [],
  bankedAmount: 0,
  lifelines: freshLifelines(),
  promotions: 0,
  demotions: 0,
  correctAnswers: 0,
  totalAnswered: 0,
  selectedOption: null,
  answerConfirmed: false,
  categoryBreakdown: {},
  engine: null,
  isNewBest: false,
  finalWinnings: 0,

  setPhase: (p) => set({ phase: p }),

  startGame: () => {
    const engine = new QuestionEngine()
    const levelQuestions = engine.draw(levelDifficulty(1), QUESTIONS_PER_LEVEL)
    set({
      phase: 'get-ready',
      currentQuestion: 1,
      levelQuestionIndex: 0,
      currentLevel: 1,
      peakLevel: 1,
      levelQuestions,
      bankedAmount: 0,
      lifelines: freshLifelines(),
      promotions: 0,
      demotions: 0,
      correctAnswers: 0,
      totalAnswered: 0,
      selectedOption: null,
      answerConfirmed: false,
      categoryBreakdown: {},
      engine,
      isNewBest: false,
      finalWinnings: 0,
    })
  },

  selectOption: (index) => {
    if (get().answerConfirmed || get().phase !== 'playing') return
    set({ selectedOption: index })
  },

  confirmAnswer: () => {
    const { selectedOption, levelQuestions, levelQuestionIndex, phase } = get()
    if (selectedOption === null || phase !== 'playing') return

    const question = levelQuestions[levelQuestionIndex]
    const isCorrect = selectedOption === question.correctIndex
    const cat = question.category
    const prev = get().categoryBreakdown[cat] ?? { correct: 0, total: 0 }

    set({
      answerConfirmed: true,
      totalAnswered: get().totalAnswered + 1,
      correctAnswers: get().correctAnswers + (isCorrect ? 1 : 0),
      categoryBreakdown: {
        ...get().categoryBreakdown,
        [cat]: { correct: prev.correct + (isCorrect ? 1 : 0), total: prev.total + 1 },
      },
      phase: 'answer-revealed',
    })
  },

  // Called when the countdown timer expires with no option selected
  timeExpired: () => {
    const { phase, levelQuestions, levelQuestionIndex } = get()
    if (phase !== 'playing') return
    const question = levelQuestions[levelQuestionIndex]
    const cat = question.category
    const prev = get().categoryBreakdown[cat] ?? { correct: 0, total: 0 }
    // Mark a forced wrong answer: selectedOption stays null, show reveal
    set({
      answerConfirmed: true,
      totalAnswered: get().totalAnswered + 1,
      categoryBreakdown: { ...get().categoryBreakdown, [cat]: { correct: prev.correct, total: prev.total + 1 } },
      phase: 'answer-revealed',
    })
  },

  continueAfterReveal: () => {
    const state = get()
    const { selectedOption, levelQuestions, levelQuestionIndex, currentLevel, currentQuestion } = state
    const question = levelQuestions[levelQuestionIndex]
    // null selectedOption means time expired — treat as wrong answer
    const isCorrect = selectedOption !== null && selectedOption === question.correctIndex

    if (!isCorrect) {
      if (currentLevel === 1) {
        set({ phase: 'game-over', finalWinnings: 0 })
        return
      }
      const newLevel = (currentLevel - 1) as GameLevel
      const bank = DEMOTION_BANK[currentLevel]
      const newLevelQuestions = state.engine!.draw(levelDifficulty(newLevel), QUESTIONS_PER_LEVEL)
      set({
        demotions: state.demotions + 1,
        currentLevel: newLevel,
        currentQuestion: levelStartQuestion(newLevel),
        levelQuestionIndex: 0,
        levelQuestions: newLevelQuestions,
        bankedAmount: bank,
        lifelines: freshLifelines(),
        selectedOption: null,
        answerConfirmed: false,
        phase: 'get-ready',
      })
      return
    }

    const isLastInLevel = levelQuestionIndex === QUESTIONS_PER_LEVEL - 1
    if (isLastInLevel) {
      if (currentLevel === TOTAL_LEVELS) {
        set({ phase: 'victory', finalWinnings: MILESTONE_AMOUNTS[TOTAL_LEVELS] })
      } else {
        set({ phase: 'milestone', selectedOption: null, answerConfirmed: false })
      }
    } else {
      set({
        levelQuestionIndex: levelQuestionIndex + 1,
        currentQuestion: currentQuestion + 1,
        selectedOption: null,
        answerConfirmed: false,
        phase: 'playing',
      })
    }
  },

  bankAndQuit: () => {
    const { currentLevel } = get()
    set({ finalWinnings: MILESTONE_AMOUNTS[currentLevel], phase: 'game-over' })
  },

  continueToNextLevel: () => {
    const state = get()
    const { currentLevel, currentQuestion } = state
    const newLevel = (currentLevel + 1) as GameLevel
    const newLevelQuestions = state.engine!.draw(levelDifficulty(newLevel), QUESTIONS_PER_LEVEL)
    set({
      promotions: state.promotions + 1,
      currentLevel: newLevel,
      peakLevel: Math.max(state.peakLevel, newLevel) as GameLevel,
      currentQuestion: currentQuestion + 1,
      levelQuestionIndex: 0,
      levelQuestions: newLevelQuestions,
      bankedAmount: MILESTONE_AMOUNTS[currentLevel],
      lifelines: freshLifelines(),
      selectedOption: null,
      answerConfirmed: false,
      phase: 'level-up',
    })
  },

  switchQuestion: () => {
    const state = get()
    const { engine, currentLevel, levelQuestions, levelQuestionIndex } = state
    if (!engine) return
    const [newQ] = engine.draw(levelDifficulty(currentLevel), 1)
    const newQuestions = [...levelQuestions]
    newQuestions[levelQuestionIndex] = newQ
    set({
      levelQuestions: newQuestions,
      selectedOption: null,
      answerConfirmed: false,
      lifelines: { ...state.lifelines, 'switch-question': true },
    })
  },

  retryQuestion: () => {
    const { phase, levelQuestions, levelQuestionIndex, categoryBreakdown, totalAnswered } = get()
    if (phase !== 'answer-revealed') return
    const question = levelQuestions[levelQuestionIndex]
    const cat = question.category
    const prev = categoryBreakdown[cat] ?? { correct: 0, total: 0 }
    set({
      selectedOption: null,
      answerConfirmed: false,
      phase: 'playing',
      totalAnswered: Math.max(0, totalAnswered - 1),
      categoryBreakdown: {
        ...categoryBreakdown,
        [cat]: { correct: prev.correct, total: Math.max(0, prev.total - 1) },
      },
    })
  },

  useLifeline: (id) => {
    set({ lifelines: { ...get().lifelines, [id]: true } })
  },

  resetGame: () =>
    set({
      phase: 'idle',
      currentQuestion: 1,
      levelQuestionIndex: 0,
      currentLevel: 1,
      peakLevel: 1,
      levelQuestions: [],
      bankedAmount: 0,
      lifelines: freshLifelines(),
      promotions: 0,
      demotions: 0,
      correctAnswers: 0,
      totalAnswered: 0,
      selectedOption: null,
      answerConfirmed: false,
      categoryBreakdown: {},
      engine: null,
      isNewBest: false,
      finalWinnings: 0,
    }),

  setNewBest: (v) => set({ isNewBest: v }),
}))
