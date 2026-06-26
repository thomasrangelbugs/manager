import { PageHeader } from '../components/game/PageHeader'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'

export function CalendarPage() {
  const club = useGameStore((state) => state.club)
  const fixtures = useGameStore((state) => state.fixtures)
  const standings = useGameStore((state) => state.standings)
  const summary = useGameStore((state) => state.summary)
  const opponents = useGameStore((state) => state.opponents)

  if (!club || !summary) return null

  const visibleFixtures = fixtures.filter(
    (fixture) =>
      fixture.round >= Math.max(1, summary.currentRound - 2) &&
      fixture.round <= Math.min(summary.totalRounds, summary.currentRound + 2) &&
      (fixture.homeClubId === club.id || fixture.awayClubId === club.id),
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendario e competicao"
        description="Avance rodada por rodada acompanhando os compromissos, o retrospecto recente e a classificacao."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Compromissos</p>
          <div className="space-y-3">
            {visibleFixtures.map((fixture) => (
              <div key={fixture.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-white">
                    {opponents.find((item) => item.clubId === fixture.homeClubId)?.name ?? fixture.homeClubId} x {opponents.find((item) => item.clubId === fixture.awayClubId)?.name ?? fixture.awayClubId}
                  </p>
                  <span className="text-xs uppercase tracking-[0.24em] text-white/45">Rodada {fixture.round}</span>
                </div>
                <p className="mt-2 text-sm text-white/60">
                  {fixture.played && fixture.result
                    ? `${fixture.result.homeScore} x ${fixture.result.awayScore} • ${fixture.result.report}`
                    : 'Ainda nao disputada'}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Classificacao</p>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-white/45">
                <tr>
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Clube</th>
                  <th className="px-3 py-3">P</th>
                  <th className="px-3 py-3">J</th>
                  <th className="px-3 py-3">V</th>
                  <th className="px-3 py-3">E</th>
                  <th className="px-3 py-3">D</th>
                  <th className="px-3 py-3">SG</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((entry, index) => (
                  <tr key={entry.clubId} className={`border-t border-white/10 ${entry.clubId === club.id ? 'bg-white/5' : ''}`}>
                    <td className="px-3 py-3 text-white/55">{index + 1}</td>
                    <td className="px-3 py-3 font-medium text-white">{entry.clubName}</td>
                    <td className="px-3 py-3 text-white/75">{entry.points}</td>
                    <td className="px-3 py-3 text-white/75">{entry.played}</td>
                    <td className="px-3 py-3 text-white/75">{entry.wins}</td>
                    <td className="px-3 py-3 text-white/75">{entry.draws}</td>
                    <td className="px-3 py-3 text-white/75">{entry.losses}</td>
                    <td className="px-3 py-3 text-white/75">{entry.goalDifference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
