import { useEffect } from 'react'
import { Play, Zap } from 'lucide-react'
import { LiveMatchCenter } from '../components/game/LiveMatchCenter'
import { PageHeader } from '../components/game/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ClubCrest } from '../components/ui/ClubCrest'
import { useGameStore } from '../store/gameStore'

export function MatchPage() {
  const club = useGameStore((state) => state.club)
  const fixtures = useGameStore((state) => state.fixtures)
  const summary = useGameStore((state) => state.summary)
  const liveMatch = useGameStore((state) => state.liveMatch)
  const opponents = useGameStore((state) => state.opponents)
  const startNextMatch = useGameStore((state) => state.startNextMatch)
  const tickLiveMatch = useGameStore((state) => state.tickLiveMatch)
  const setMatchAdjustment = useGameStore((state) => state.setMatchAdjustment)
  const finalizeLiveMatch = useGameStore((state) => state.finalizeLiveMatch)

  useEffect(() => {
    if (!liveMatch || liveMatch.isComplete) return
    const timer = window.setInterval(() => {
      tickLiveMatch()
    }, 650)
    return () => window.clearInterval(timer)
  }, [liveMatch, tickLiveMatch])

  if (!club || !summary) return null

  const nextFixture = fixtures.find(
    (fixture) =>
      !fixture.played &&
      fixture.round >= summary.currentRound &&
      (fixture.homeClubId === club.id || fixture.awayClubId === club.id),
  )
  const homeName = nextFixture
    ? opponents.find((item) => item.clubId === nextFixture.homeClubId)?.name ?? nextFixture.homeClubId
    : ''
  const awayName = nextFixture
    ? opponents.find((item) => item.clubId === nextFixture.awayClubId)?.name ?? nextFixture.awayClubId
    : ''
  const homeClub = nextFixture
    ? nextFixture.homeClubId === club.id
      ? club
      : opponents.find((item) => item.clubId === nextFixture.homeClubId)
    : null
  const awayClub = nextFixture
    ? nextFixture.awayClubId === club.id
      ? club
      : opponents.find((item) => item.clubId === nextFixture.awayClubId)
    : null

  const liveHomeClub =
    liveMatch?.homeClubId === club.id ? club : opponents.find((item) => item.clubId === liveMatch?.homeClubId)
  const liveAwayClub =
    liveMatch?.awayClubId === club.id ? club : opponents.find((item) => item.clubId === liveMatch?.awayClubId)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Central da partida"
        description="Inicie o proximo jogo, acompanhe o relatorio ao vivo e altere a postura do time durante a simulacao."
      />

      {!liveMatch ? (
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Pre-jogo</p>
          {nextFixture && homeClub && awayClub ? (
            <div className="grid gap-5 rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
              <div className="flex items-center gap-4">
                <ClubCrest club={homeClub} className="h-14 w-14" />
                <div>
                  <p className="font-display text-2xl font-bold text-white">{homeName}</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-white/40">Mandante</p>
                </div>
              </div>
              <p className="text-center font-display text-4xl font-bold text-white/80">x</p>
              <div className="flex items-center justify-end gap-4">
                <div className="text-right">
                  <p className="font-display text-2xl font-bold text-white">{awayName}</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-white/40">Visitante</p>
                </div>
                <ClubCrest club={awayClub} className="h-14 w-14" />
              </div>
            </div>
          ) : (
            <h2 className="font-display text-4xl font-bold text-white">Sem partidas pendentes</h2>
          )}
          <p className="text-sm text-white/60">
            {nextFixture
              ? 'A simulacao considera qualidade do elenco, entrosamento, moral, forma fisica, tatica e mando de campo.'
              : 'A temporada atual ja terminou. Inicie uma nova carreira ou revise o calendario.'}
          </p>
          {nextFixture ? (
            <Button size="lg" leftIcon={<Play size={18} />} onClick={startNextMatch} sound="confirm">
              Simular partida
            </Button>
          ) : (
            <Button variant="secondary" leftIcon={<Zap size={16} />} disabled>
              Nenhuma partida disponivel
            </Button>
          )}
        </Card>
      ) : (
        liveHomeClub &&
        liveAwayClub && (
          <LiveMatchCenter
            liveMatch={liveMatch}
            homeClub={liveHomeClub}
            awayClub={liveAwayClub}
            onAdjustment={setMatchAdjustment}
            onFinalize={finalizeLiveMatch}
          />
        )
      )}
    </div>
  )
}
