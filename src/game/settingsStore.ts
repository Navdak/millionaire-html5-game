import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Language } from '../i18n/types'

export type { Language }
export type Theme = 'midnight-gold' | 'neon-arcade' | 'soft-pastel'
export type Difficulty = 'simple' | 'classic' | 'expert'

export const TIMER_SECONDS: Record<Difficulty, number> = {
  simple: 45,
  classic: 30,
  expert: 20,
}

interface SettingsState {
  soundEnabled: boolean
  musicEnabled: boolean
  sfxVolume: number
  musicVolume: number
  vibrationEnabled: boolean
  showHints: boolean
  theme: Theme
  difficulty: Difficulty
  language: Language

  setSoundEnabled: (v: boolean) => void
  setMusicEnabled: (v: boolean) => void
  setSfxVolume: (v: number) => void
  setMusicVolume: (v: number) => void
  setVibrationEnabled: (v: boolean) => void
  setShowHints: (v: boolean) => void
  setTheme: (t: Theme) => void
  setDifficulty: (d: Difficulty) => void
  setLanguage: (l: Language) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      musicEnabled: true,
      sfxVolume: 80,
      musicVolume: 70,
      vibrationEnabled: true,
      showHints: true,
      theme: 'midnight-gold',
      difficulty: 'classic',
      language: 'en',

      setSoundEnabled: (v) => set({ soundEnabled: v }),
      setMusicEnabled: (v) => set({ musicEnabled: v }),
      setSfxVolume: (v) => set({ sfxVolume: v, soundEnabled: v > 0 }),
      setMusicVolume: (v) => set({ musicVolume: v, musicEnabled: v > 0 }),
      setVibrationEnabled: (v) => set({ vibrationEnabled: v }),
      setShowHints: (v) => set({ showHints: v }),
      setTheme: (t) => set({ theme: t }),
      setDifficulty: (d) => set({ difficulty: d }),
      setLanguage: (l) => set({ language: l }),
    }),
    { name: 'millionaire-settings' }
  )
)
