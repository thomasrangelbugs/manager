import { useState } from 'react'
import type { Player } from '../../types/game'
import { getInitials } from '../../utils/format'

export function PlayerAvatar({
  player,
  className = 'h-16 w-16',
}: {
  player: Pick<Player, 'name' | 'image' | 'position'>
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  if (!failed) {
    return (
      <img
        src={player.image}
        alt={player.name}
        className={`${className} rounded-2xl object-cover`}
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <div className={`${className} relative overflow-hidden rounded-2xl border border-white/10 bg-white/5`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_28%),linear-gradient(135deg,var(--club-primary),rgba(6,10,12,0.2),var(--club-secondary))]" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="font-display text-lg font-bold text-white">{getInitials(player.name)}</p>
          <p className="text-[10px] uppercase tracking-[0.22em] text-white/65">{player.position}</p>
        </div>
      </div>
    </div>
  )
}
