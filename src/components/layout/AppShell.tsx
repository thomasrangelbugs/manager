import { useState } from 'react'
import { BarChart3, CalendarRange, ChevronLeft, DollarSign, GalleryHorizontal, Home, Menu, Newspaper, Settings, Shield, Swords, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useGameStore } from '../../store/gameStore'
import { formatRound } from '../../utils/format'
import { Button } from '../ui/Button'
import { ClubCrest } from '../ui/ClubCrest'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/squad', label: 'Elenco', icon: Users },
  { to: '/tactics', label: 'Tatica', icon: Shield },
  { to: '/match', label: 'Partida', icon: Swords },
  { to: '/calendar', label: 'Calendario', icon: CalendarRange },
  { to: '/transfers', label: 'Transferencias', icon: BarChart3 },
  { to: '/finances', label: 'Financas', icon: DollarSign },
  { to: '/news', label: 'Noticias', icon: Newspaper },
  { to: '/gallery', label: 'Galeria', icon: GalleryHorizontal },
  { to: '/settings', label: 'Configuracoes', icon: Settings },
]

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenu, setMobileMenu] = useState(false)
  const club = useGameStore((state) => state.club)
  const coachName = useGameStore((state) => state.coachName)
  const summary = useGameStore((state) => state.summary)
  const saveMeta = useGameStore((state) => state.saveMeta)

  if (!club || !summary) {
    return <div className="min-h-screen">{children}</div>
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-6 px-4 py-4 sm:px-5 lg:px-6">
        <aside className="hidden w-[280px] shrink-0 lg:block">
          <div className="sticky top-4 space-y-4">
            <div className="glass-panel p-5">
              <div className="flex items-center gap-4">
                <ClubCrest club={club} className="h-16 w-16" />
                <div>
                  <p className="font-display text-3xl font-bold text-white">ADM</p>
                  <p className="text-sm text-white/55">Arena do Mestre</p>
                </div>
              </div>
            </div>
            <nav className="glass-panel p-3">
              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                          isActive
                            ? 'bg-white/10 text-white'
                            : 'text-white/60 hover:bg-white/5 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={18} />
                      {item.label}
                    </NavLink>
                  )
                })}
              </div>
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="glass-panel mb-5 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex items-center gap-4">
              <button
                className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 lg:hidden"
                onClick={() => setMobileMenu(true)}
                aria-label="Abrir menu"
              >
                <Menu size={18} />
              </button>
              <ClubCrest club={club} className="h-14 w-14" />
              <div>
                <p className="font-display text-2xl font-bold text-white">{club.name}</p>
                <p className="text-sm text-white/55">
                  {coachName} • {formatRound(summary.currentRound)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-white/60">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                Autosave: {saveMeta.lastSavedAt ? new Date(saveMeta.lastSavedAt).toLocaleTimeString('pt-BR') : 'nunca'}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                Objetivo: {club.expectation}
              </div>
            </div>
          </header>

          <main className="space-y-6">{children}</main>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#05100f]/90 px-3 py-2 backdrop-blur-xl lg:hidden safe-bottom">
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-2">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] transition ${
                    isActive ? 'bg-white/10 text-white' : 'text-white/55'
                  }`
                }
              >
                <Icon size={16} />
                {item.label}
              </NavLink>
            )
          })}
        </div>
      </div>

      {mobileMenu ? (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur lg:hidden">
          <div className="absolute left-0 top-0 flex h-full w-[88vw] max-w-sm flex-col gap-4 border-r border-white/10 bg-[#071413] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ClubCrest club={club} className="h-12 w-12" />
                <div>
                  <p className="font-display text-xl font-bold text-white">{club.name}</p>
                  <p className="text-xs text-white/45">{coachName}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" leftIcon={<ChevronLeft size={18} />} onClick={() => setMobileMenu(false)} />
            </div>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenu(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-white/60 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                )
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
