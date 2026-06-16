import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useSettingsStore } from './game/settingsStore'
import { useGameStore } from './game/gameStore'
import { RTL_LANGUAGES } from './i18n/types'
import { PageTransition } from './components/PageTransition'
import { SplashScreen } from './screens/SplashScreen'
import { ProfileSetupScreen } from './screens/ProfileSetupScreen'
import { HomeScreen } from './screens/HomeScreen'
import { GetReadyScreen } from './screens/GetReadyScreen'
import { PlayScreen } from './screens/PlayScreen'
import { GameOverScreen } from './screens/GameOverScreen'
import { LeaderboardScreen } from './screens/LeaderboardScreen'
import { SettingsScreen } from './screens/SettingsScreen'

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSettingsStore((s) => s.theme)
  const language = useSettingsStore((s) => s.language)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'midnight-gold') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', theme)
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.dir = RTL_LANGUAGES.includes(language) ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  return <>{children}</>
}

function PlayRouter() {
  const phase = useGameStore((s) => s.phase)

  if (phase === 'get-ready' || phase === 'level-up') {
    return <GetReadyScreen />
  }
  if (phase === 'idle') {
    return <Navigate to="/home" replace />
  }
  return <PlayScreen />
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><SplashScreen /></PageTransition>} />
        <Route path="/setup" element={<PageTransition><ProfileSetupScreen /></PageTransition>} />
        <Route path="/home" element={<PageTransition><HomeScreen /></PageTransition>} />
        <Route path="/play" element={<PageTransition><PlayRouter /></PageTransition>} />
        <Route path="/game-over" element={<PageTransition><GameOverScreen /></PageTransition>} />
        <Route path="/leaderboard" element={<PageTransition><LeaderboardScreen /></PageTransition>} />
        <Route path="/settings" element={<PageTransition><SettingsScreen /></PageTransition>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AnimatedRoutes />
      </ThemeProvider>
    </BrowserRouter>
  )
}
