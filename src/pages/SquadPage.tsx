import { useMemo, useState } from 'react'
import { Filter } from 'lucide-react'
import { PageHeader } from '../components/game/PageHeader'
import { PlayerCard } from '../components/game/PlayerCard'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'

export function SquadPage() {
  const squad = useGameStore((state) => state.squad)
  const [position, setPosition] = useState('all')
  const [status, setStatus] = useState('all')
  const [ageRange, setAgeRange] = useState(40)
  const [minimumOverall, setMinimumOverall] = useState(60)

  const filteredSquad = useMemo(
    () =>
      squad.filter((player) => {
        if (position !== 'all' && player.position !== position) return false
        if (status !== 'all' && player.status !== status) return false
        if (player.age > ageRange) return false
        if (player.overall < minimumOverall) return false
        return true
      }),
    [ageRange, minimumOverall, position, squad, status],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Elenco"
        description="Analise o plantel, filtre por papel tatico e acompanhe atributos, moral, fadiga e valor de mercado."
      />

      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-white/55">
          <Filter size={16} />
          <p className="text-xs uppercase tracking-[0.28em]">Filtros</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <select value={position} onChange={(event) => setPosition(event.target.value)} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
            <option value="all">Todas as posicoes</option>
            {['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
            <option value="all">Todos os status</option>
            {['titular', 'reserva', 'promessa', 'lesionado', 'suspenso'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <label className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/70">
            Idade ate {ageRange}
            <input type="range" min="18" max="40" value={ageRange} onChange={(event) => setAgeRange(Number(event.target.value))} className="mt-2 w-full" />
          </label>
          <label className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/70">
            Overall minimo {minimumOverall}
            <input type="range" min="60" max="90" value={minimumOverall} onChange={(event) => setMinimumOverall(Number(event.target.value))} className="mt-2 w-full" />
          </label>
        </div>
        <Button variant="ghost" size="sm" onClick={() => {
          setPosition('all')
          setStatus('all')
          setAgeRange(40)
          setMinimumOverall(60)
        }}>
          Limpar filtros
        </Button>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {filteredSquad.map((player) => (
          <PlayerCard key={player.id} player={player} />
        ))}
      </div>

      {!filteredSquad.length ? (
        <Card className="text-center">
          <p className="font-display text-2xl text-white">Nenhum jogador encontrado</p>
          <p className="mt-2 text-sm text-white/55">Ajuste os filtros para voltar a enxergar o plantel completo.</p>
        </Card>
      ) : null}
    </div>
  )
}
