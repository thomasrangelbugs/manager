import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { X } from 'lucide-react'
import { BENCH_SLOT_IDS } from '../../data/formations'
import type { Player, TacticSetup } from '../../types/game'
import { getFormationDefinition } from '../../utils/generators'
import { cn } from '../../utils/format'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { PlayerAvatar } from '../ui/PlayerAvatar'

function DragPlayer({
  player,
  compact = false,
}: {
  player: Player
  compact?: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: player.id,
  })

  return (
    <button
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
      }}
      className={cn(
        'w-full rounded-2xl border border-white/10 bg-black/35 text-left transition',
        compact ? 'p-2' : 'p-3',
        isDragging && 'opacity-55',
      )}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-center gap-3">
        <PlayerAvatar player={player} className={compact ? 'h-10 w-10' : 'h-12 w-12'} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{player.name}</p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/45">
            {player.position} | {player.overall}
          </p>
        </div>
      </div>
    </button>
  )
}

function Slot({
  id,
  label,
  player,
  x,
  y,
  onClear,
}: {
  id: string
  label: string
  player?: Player
  x?: number
  y?: number
  onClear: (id: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'rounded-2xl border border-white/10 bg-black/35 p-2 backdrop-blur-xl transition',
        isOver && 'border-[var(--club-accent)] bg-white/10',
        x !== undefined && y !== undefined && 'absolute w-[92px] -translate-x-1/2 -translate-y-1/2 sm:w-[108px]',
      )}
      style={x !== undefined && y !== undefined ? { left: `${x}%`, top: `${y}%` } : undefined}
    >
      {player ? (
        <div className="space-y-2">
          <DragPlayer player={player} compact />
          <Button variant="ghost" size="sm" className="w-full text-xs" leftIcon={<X size={14} />} onClick={() => onClear(id)}>
            Limpar
          </Button>
        </div>
      ) : (
        <div className="grid h-[72px] place-items-center rounded-xl border border-dashed border-white/10 text-center text-[11px] uppercase tracking-[0.22em] text-white/35">
          {label}
        </div>
      )}
    </div>
  )
}

export function LineupField({
  tactics,
  squad,
  onAssign,
  onClear,
}: {
  tactics: TacticSetup
  squad: Player[]
  onAssign: (playerId: string, targetId: string) => void
  onClear: (targetId: string) => void
}) {
  const formation = getFormationDefinition(tactics.formation)
  const sensors = useSensors(useSensor(PointerSensor), useSensor(TouchSensor))
  const assignedIds = new Set(
    [...Object.values(tactics.starters), ...tactics.bench].filter(Boolean) as string[],
  )
  const playersById = new Map(squad.map((player) => [player.id, player]))
  const availablePlayers = squad
    .filter((player) => !assignedIds.has(player.id) && !['lesionado', 'suspenso'].includes(player.status))
    .sort((a, b) => b.overall - a.overall)

  const handleDragEnd = (event: DragEndEvent) => {
    const overId = event.over?.id
    if (!overId) return
    onAssign(String(event.active.id), String(overId))
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="overflow-hidden bg-[linear-gradient(180deg,rgba(5,19,16,0.95),rgba(7,33,27,0.92))] p-3 sm:p-5">
          <div className="relative min-h-[560px] overflow-hidden rounded-[2rem] border border-emerald-400/20 bg-[radial-gradient(circle_at_50%_50%,rgba(38,185,120,0.18),transparent_38%),linear-gradient(180deg,rgba(19,84,60,0.95),rgba(8,34,26,0.98))]">
            <div className="absolute inset-5 rounded-[1.6rem] border border-white/10" />
            <div className="absolute inset-x-[12%] top-[12%] h-[76%] rounded-[42%] border border-white/10 opacity-45" />
            <div className="absolute inset-x-[20%] top-1/2 h-px bg-white/12" />
            <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/12" />
            <div className="absolute inset-y-[26%] left-[8%] w-[12%] rounded-2xl border border-white/8" />
            <div className="absolute inset-y-[26%] right-[8%] w-[12%] rounded-2xl border border-white/8" />

            {formation.slots.map((slot) => (
              <Slot
                key={slot.id}
                id={slot.id}
                label={slot.label}
                player={playersById.get(tactics.starters[slot.id] ?? '')}
                x={slot.x}
                y={slot.y}
                onClear={onClear}
              />
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {BENCH_SLOT_IDS.map((slotId, index) => (
              <Slot
                key={slotId}
                id={slotId}
                label={`Banco ${index + 1}`}
                player={playersById.get(tactics.bench[index] ?? '')}
                onClear={onClear}
              />
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <p className="text-xs uppercase tracking-[0.3em] text-white/45">Arraste para escalar</p>
            <div className="space-y-3">
              {availablePlayers.map((player) => (
                <DragPlayer key={player.id} player={player} />
              ))}
              {!availablePlayers.length ? (
                <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-white/45">
                  Todos os jogadores disponiveis ja foram posicionados.
                </div>
              ) : null}
            </div>
          </Card>
        </div>
      </div>
    </DndContext>
  )
}
