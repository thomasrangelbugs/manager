import { ArrowLeft, DollarSign, Flag, Footprints, Star } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../components/game/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PlayerAvatar } from '../components/ui/PlayerAvatar'
import { useGameStore } from '../store/gameStore'
import { formatCurrency } from '../utils/format'

function AttributeBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/55">{label}</span>
        <span className="font-medium text-white">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--club-primary),var(--club-accent))]" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export function PlayerPage() {
  const navigate = useNavigate()
  const { playerId } = useParams()
  const player = useGameStore((state) => state.squad.find((item) => item.id === playerId))
  const setSetPiece = useGameStore((state) => state.setSetPiece)
  const sellPlayer = useGameStore((state) => state.sellPlayer)

  if (!player) {
    return (
      <Card>
        <p className="font-display text-2xl text-white">Jogador nao encontrado</p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={player.name}
        description="Status fisico, atributos, valor de mercado e acoes rapidas para o planejamento do elenco."
        action={
          <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={() => navigate('/squad')}>
            Voltar ao elenco
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="space-y-5">
          <div className="flex items-center gap-4">
            <PlayerAvatar player={player} className="h-24 w-24" />
            <div>
              <p className="font-display text-3xl font-bold text-white">{player.name}</p>
              <p className="text-sm uppercase tracking-[0.24em] text-white/45">{player.position} • {player.status}</p>
            </div>
          </div>

          <div className="grid gap-3 text-sm text-white/70">
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Overall</span><strong className="text-white">{player.overall}</strong></div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Potencial</span><strong className="text-white">{player.potential}</strong></div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Valor</span><strong className="text-white">{formatCurrency(player.marketValue)}</strong></div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Salario</span><strong className="text-white">{formatCurrency(player.salary)}</strong></div>
          </div>

          <div className="space-y-3">
            <Button className="w-full" variant="secondary" leftIcon={<Star size={16} />} onClick={() => setSetPiece('captainId', player.id)}>
              Definir como capitao
            </Button>
            <Button className="w-full" variant="secondary" leftIcon={<Flag size={16} />} onClick={() => setSetPiece('penaltyId', player.id)}>
              Definir para penaltis
            </Button>
            <Button className="w-full" variant="danger" leftIcon={<DollarSign size={16} />} onClick={() => sellPlayer(player.id)}>
              Colocar a venda agora
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="grid gap-4 md:grid-cols-2">
            <AttributeBar label="Velocidade" value={player.pace} />
            <AttributeBar label="Passe" value={player.passing} />
            <AttributeBar label="Finalizacao" value={player.finishing} />
            <AttributeBar label="Marcacao" value={player.defending} />
            <AttributeBar label="Fisico" value={player.physical} />
            <AttributeBar label="Resistencia" value={player.stamina} />
            <AttributeBar label="Moral" value={player.morale} />
            <AttributeBar label="Forma" value={player.form} />
          </Card>

          <Card className="space-y-4">
            <p className="font-display text-2xl font-semibold text-white">Ficha rapida</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/70"><strong className="block text-white">Idade</strong>{player.age} anos</div>
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/70"><strong className="block text-white">Nacionalidade</strong>{player.nationality}</div>
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/70"><strong className="block text-white">Pe dominante</strong><span className="inline-flex items-center gap-2"><Footprints size={14} />{player.dominantFoot}</span></div>
              <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/70"><strong className="block text-white">Evolucao recente</strong>{player.recentDelta > 0 ? `+${player.recentDelta}` : player.recentDelta}</div>
            </div>
            <p className="text-sm text-white/60">{player.history}</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
