import { type ReactElement, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { SplashScreen } from './components/ui/SplashScreen'
import { ToastStack } from './components/ui/ToastStack'
import { useHydrated } from './hooks/useHydrated'
import { AboutPage } from './pages/AboutPage'
import { CalendarPage } from './pages/CalendarPage'
import { DashboardPage } from './pages/DashboardPage'
import { FinancesPage } from './pages/FinancesPage'
import { GalleryPage } from './pages/GalleryPage'
import { HomePage } from './pages/HomePage'
import { MatchPage } from './pages/MatchPage'
import { NewCareerPage } from './pages/NewCareerPage'
import { NewsPage } from './pages/NewsPage'
import { PlayerPage } from './pages/PlayerPage'
import { SettingsPage } from './pages/SettingsPage'
import { SquadPage } from './pages/SquadPage'
import { TacticsPage } from './pages/TacticsPage'
import { TransfersPage } from './pages/TransfersPage'
import { useGameStore } from './store/gameStore'
import { syncAmbient, unlockAudio } from './utils/audio'

function ThemeSync() {
  const club = useGameStore((state) => state.club)

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--club-primary', club?.colors[0] ?? '#22c55e')
    root.style.setProperty('--club-secondary', club?.colors[1] ?? '#0ea5e9')
    root.style.setProperty('--club-accent', club?.colors[2] ?? '#f59e0b')
  }, [club])

  return null
}

function AudioSync() {
  const settings = useGameStore((state) => state.settings)

  useEffect(() => {
    const resume = () => unlockAudio(settings)
    window.addEventListener('pointerdown', resume, { once: true })
    return () => window.removeEventListener('pointerdown', resume)
  }, [settings])

  useEffect(() => {
    syncAmbient(settings)
  }, [settings])

  return null
}

function ProtectedRoute({ children }: { children: ReactElement }) {
  const status = useGameStore((state) => state.status)
  const location = useLocation()

  if (status !== 'active') {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }

  return children
}

function AppRoutes() {
  const status = useGameStore((state) => state.status)
  const withOptionalShell = (page: ReactElement) =>
    status === 'active' ? <AppShell>{page}</AppShell> : page

  return (
    <Routes>
      <Route
        path="/"
        element={status === 'active' ? <Navigate to="/dashboard" replace /> : <HomePage />}
      />
      <Route path="/home" element={<HomePage />} />
      <Route path="/new-career" element={<NewCareerPage />} />
      <Route path="/gallery" element={withOptionalShell(<GalleryPage />)} />
      <Route path="/settings" element={withOptionalShell(<SettingsPage />)} />
      <Route path="/about" element={withOptionalShell(<AboutPage />)} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppShell>
              <DashboardPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/squad"
        element={
          <ProtectedRoute>
            <AppShell>
              <SquadPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/squad/:playerId"
        element={
          <ProtectedRoute>
            <AppShell>
              <PlayerPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tactics"
        element={
          <ProtectedRoute>
            <AppShell>
              <TacticsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/match"
        element={
          <ProtectedRoute>
            <AppShell>
              <MatchPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <AppShell>
              <CalendarPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transfers"
        element={
          <ProtectedRoute>
            <AppShell>
              <TransfersPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/finances"
        element={
          <ProtectedRoute>
            <AppShell>
              <FinancesPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/news"
        element={
          <ProtectedRoute>
            <AppShell>
              <NewsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={status === 'active' ? '/dashboard' : '/'} replace />} />
    </Routes>
  )
}

function App() {
  const hydrated = useHydrated()
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  if (!hydrated || showSplash) {
    return <SplashScreen />
  }

  return (
    <BrowserRouter>
      <ThemeSync />
      <AudioSync />
      <AppRoutes />
      <ToastStack />
    </BrowserRouter>
  )
}

export default App
