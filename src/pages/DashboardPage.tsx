import { ArrowRight, CircleDollarSign, Crown, Flag, Trophy, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { MetricCard } from '../components/game/MetricCard'
import { PageHeader } from '../components/game/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'
import { formatCompact, formatCurrency } from '../utils/format'

export function DashboardPage() {
  const navigate = useNavigate()
  const club = useGameStore((state) => state.club)
  const fixtures = useGameStore((state) => state.fixtures)
  const standings = useGameStore((state) => state.standings)
  const summary = useGameStore((state) => state.summary)
  const finances = useGameStore((state) => state.finances)
  const squad = useGameStore((state) => state.squad)
  const achievements = useGameStore((state) => state.achievements)
  const news = useGameStore((state) => state.news)
  const opponents = useGameStore((state) => state.opponents)

  if (!club || !summary || !finances) return null

  const nextFixture = fixtures.find(
    (fixture) =>
      !fixture.played &&
      fixture.round >= summary.currentRound &&
      (fixture.homeClubId === club.id || fixture.awayClubId === club.id),
  )
  const position = standings.findIndex((entry) => entry.clubId === club.id) + 1
  const squadValue = squad.reduce((sum, player) => sum + player.marketValue, 0)
  const topScorers = [...squad].sort((a, b) => b.goals - a.goals || b.overall - a.overall).slice(0, 4)
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length
  const homeName = nextFixture
    ? opponents.find((item) => item.clubId === nextFixture.homeClubId)?.name ?? nextFixture.homeClubId
    : ''
  const awayName = nextFixture
    ? opponents.find((item) => item.clubId === nextFixture.awayClubId)?.name ?? nextFixture.awayClubId
    : ''

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Painel do ${club.name}`}
        description="Resumo rapido da carreira, ambiente do elenco, proximo jogo e sinais do mercado."
        action={
          <Button leftIcon={<ArrowRight size={16} />} onClick={() => navigate('/match')}>
            Ir para partida
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Posicao" value={`${position || '-'}º`} detail="Colocacao no campeonato" icon={<Trophy size={18} />} />
        <MetricCard label="Orcamento" value={formatCompact(finances.budget)} detail={formatCurrency(finances.budget)} icon={<Wallet size={18} />} />
        <MetricCard label="Valor do elenco" value={formatCompact(squadValue)} detail={formatCurrency(squadValue)} icon={<CircleDollarSign size={18} />} />
        <MetricCard label="Conquistas" value={`${unlockedCount}/${achievements.length}`} detail="Marcos desbloqueados" icon={<Crown size={18} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Proximo compromisso</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                {nextFixture ? `${homeName} x ${awayName}` : 'Temporada encerrada'}
              </h2>
              <p className="mt-2 text-sm text-white/60">
                {nextFixture ? `Rodada ${nextFixture.round}. Ajuste a equipe e acompanhe a simulacao completa.` : 'Nao ha mais partidas programadas.'}
              </p>
            </div>
            <Button variant="secondary" onClick={() => navigate('/calendar')} leftIcon={<Flag size={16} />}>
              Ver calendario
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Resumo de temporada</p>
              <p className="mt-3 text-sm text-white/65">Resultados recentes: {summary.recentResults.join(' • ') || 'sem jogos ainda'}</p>
              <p className="mt-2 text-sm text-white/65">Meta principal: {club.expectation}</p>
            </div>
            <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Clima do elenco</p>
              <p className="mt-3 text-sm text-white/65">
                Moral media: {Math.round(squad.reduce((sum, player) => sum + player.morale, 0) / Math.max(1, squad.length))}
              </p>
              <p className="mt-2 text-sm text-white/65">
                Fadiga media: {Math.round(squad.reduce((sum, player) => sum + player.fatigue, 0) / Math.max(1, squad.length))}
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Top artilheiros do elenco</p>
          <div className="space-y-3">
            {topScorers.map((player) => (
              <div key={player.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <div>
                  <p className="font-medium text-white">{player.name}</p>
                  <p className="text-xs uppercase tracking-[0.22em] text-white/40">{player.position}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-bold text-white">{player.goals}</p>
                  <p className="text-xs text-white/45">gols</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Conquistas</p>
          <div className="space-y-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`rounded-2xl border px-4 py-3 ${
                  achievement.unlocked
                    ? 'border-emerald-400/25 bg-emerald-400/10'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                <p className="font-medium text-white">{achievement.title}</p>
                <p className="mt-1 text-sm text-white/60">{achievement.description}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs uppercase tracking-[0.3em] text-white/45">Central de noticias</p>
            <Button variant="ghost" size="sm" onClick={() => navigate('/news')}>
              Abrir feed completo
            </Button>
          </div>
          <div className="space-y-3">
            {news.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-white/35">{item.type}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-white">{item.title}</p>
                <p className="mt-2 text-sm text-white/60">{item.body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
