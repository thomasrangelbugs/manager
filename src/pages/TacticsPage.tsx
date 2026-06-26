import { PageHeader } from '../components/game/PageHeader'
import { LineupField } from '../components/game/LineupField'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'

export function TacticsPage() {
  const tactics = useGameStore((state) => state.tactics)
  const squad = useGameStore((state) => state.squad)
  const setFormation = useGameStore((state) => state.setFormation)
  const setMentality = useGameStore((state) => state.setMentality)
  const setStyle = useGameStore((state) => state.setStyle)
  const setSetPiece = useGameStore((state) => state.setSetPiece)
  const assignPlayerToTarget = useGameStore((state) => state.assignPlayerToTarget)
  const clearTarget = useGameStore((state) => state.clearTarget)

  if (!tactics) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Escalacao e tatica"
        description="Monte os titulares, organize o banco, defina a formacao e ajuste a maneira como sua equipe ataca e defende."
      />

      <Card className="grid gap-4 xl:grid-cols-4">
        <label className="space-y-2 text-sm text-white/65">
          Formacao
          <select value={tactics.formation} onChange={(event) => setFormation(event.target.value as typeof tactics.formation)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
            {['4-3-3', '4-4-2', '4-2-3-1', '3-5-2'].map((formation) => (
              <option key={formation} value={formation}>{formation}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm text-white/65">
          Mentalidade
          <select value={tactics.mentality} onChange={(event) => setMentality(event.target.value as typeof tactics.mentality)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
            {['defensiva', 'equilibrada', 'ofensiva'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm text-white/65">
          Estilo
          <select value={tactics.style} onChange={(event) => setStyle(event.target.value as typeof tactics.style)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
            {['posse de bola', 'contra-ataque', 'pressao alta', 'jogo pelas laterais'].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-4 text-sm text-white/65">
          Arraste jogadores disponiveis para o campo e para o banco. Toque em limpar para liberar um espaco.
        </div>
      </Card>

      <LineupField tactics={tactics} squad={squad} onAssign={assignPlayerToTarget} onClear={clearTarget} />

      <Card className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ['captainId', 'Capitao'],
          ['freeKickId', 'Falta'],
          ['cornerId', 'Escanteio'],
          ['penaltyId', 'Penalti'],
        ].map(([key, label]) => (
          <label key={key} className="space-y-2 text-sm text-white/65">
            {label}
            <select
              value={tactics.setPieces[key as keyof typeof tactics.setPieces] ?? ''}
              onChange={(event) => setSetPiece(key as keyof typeof tactics.setPieces, event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none"
            >
              {squad.map((player) => (
                <option key={player.id} value={player.id}>{player.name}</option>
              ))}
            </select>
          </label>
        ))}
      </Card>
    </div>
  )
}
