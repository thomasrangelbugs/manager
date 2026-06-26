import { Link } from 'react-router-dom'
import type { Player } from '../../types/game'
import { formatCurrency } from '../../utils/format'
import { Card } from '../ui/Card'
import { PlayerAvatar } from '../ui/PlayerAvatar'

export function PlayerCard({ player }: { player: Player }) {
  return (
    <Link to={`/squad/${player.id}`}>
      <Card className="space-y-4 transition duration-200 hover:-translate-y-1 hover:border-white/15">
        <div className="flex items-start gap-4">
          <PlayerAvatar player={player} className="h-16 w-16 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl font-semibold text-white">{player.name}</p>
            <div className="mt-1 flex flex-wrap gap-2 text-xs uppercase tracking-[0.24em] text-white/45">
              <span>{player.position}</span>
              <span>{player.age} anos</span>
              <span>{player.status}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 px-3 py-2 text-center">
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">OVR</p>
            <p className="font-display text-2xl font-bold text-white">{player.overall}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-sm text-white/75">
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Moral</p>
            <p>{player.morale}</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Forma</p>
            <p>{player.form}</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/45">Fadiga</p>
            <p>{player.fatigue}</p>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-white/55">
          <span>Valor</span>
          <span className="font-medium text-white/85">{formatCurrency(player.marketValue)}</span>
        </div>
      </Card>
    </Link>
  )
}
