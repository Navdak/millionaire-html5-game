import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface GameResult {
  id: string
  date: string
  playerName: string
  country: string
  winnings: number
  questionsAnswered: number
  correctAnswers: number
  promotions: number
  demotions: number
  levelReached: number
  categoryBreakdown: Record<string, { correct: number; total: number }>
}

interface ProfileState {
  playerName: string
  country: string
  isProfileSet: boolean
  totalGamesPlayed: number
  highestWinnings: number
  highestLevelReached: number
  totalCorrect: number
  totalQuestions: number
  totalPromotions: number
  totalDemotions: number
  recentResults: GameResult[]

  setProfile: (name: string, country: string) => void
  recordResult: (result: GameResult) => boolean
  resetProgress: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      playerName: '',
      country: '',
      isProfileSet: false,
      totalGamesPlayed: 0,
      highestWinnings: 0,
      highestLevelReached: 1,
      totalCorrect: 0,
      totalQuestions: 0,
      totalPromotions: 0,
      totalDemotions: 0,
      recentResults: [],

      setProfile: (name, country) =>
        set({ playerName: name, country, isProfileSet: true }),

      recordResult: (result) => {
        const state = get()
        const isNewBest = result.winnings > state.highestWinnings
        const updated = [result, ...state.recentResults].slice(0, 50)
        set({
          totalGamesPlayed: state.totalGamesPlayed + 1,
          highestWinnings: isNewBest ? result.winnings : state.highestWinnings,
          highestLevelReached: Math.max(state.highestLevelReached, result.levelReached),
          totalCorrect: state.totalCorrect + result.correctAnswers,
          totalQuestions: state.totalQuestions + result.questionsAnswered,
          totalPromotions: state.totalPromotions + result.promotions,
          totalDemotions: state.totalDemotions + result.demotions,
          recentResults: updated,
        })
        return isNewBest
      },

      resetProgress: () =>
        set({
          isProfileSet: false,
          playerName: '',
          country: '',
          totalGamesPlayed: 0,
          highestWinnings: 0,
          highestLevelReached: 1,
          totalCorrect: 0,
          totalQuestions: 0,
          totalPromotions: 0,
          totalDemotions: 0,
          recentResults: [],
        }),
    }),
    { name: 'millionaire-profile' }
  )
)
