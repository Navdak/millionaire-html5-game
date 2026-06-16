import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSettingsStore } from './game/settingsStore'
import { useGameStore } from './game/gameStore'
import { RTL_LANGUAGES } from './i18n/types'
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

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/setup" element={<ProfileSetupScreen />} />
          <Route path="/home" element={<HomeScreen />} />
          <Route path="/play" element={<PlayRouter />} />
          <Route path="/game-over" element={<GameOverScreen />} />
          <Route path="/leaderboard" element={<LeaderboardScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  )
}
