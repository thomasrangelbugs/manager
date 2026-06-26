import { useState } from 'react'
import type { ClubTemplate, OpponentProfile } from '../../types/game'
import { getInitials } from '../../utils/format'

type CrestClub = Pick<ClubTemplate, 'id' | 'name' | 'shortName' | 'colors'> | Pick<OpponentProfile, 'clubId' | 'name' | 'shortName' | 'colors'>

function normalizeClub(club: CrestClub) {
  if ('id' in club) {
    return {
      id: club.id,
      name: club.name,
      shortName: club.shortName,
      colors: club.colors,
    }
  }

  return {
    id: club.clubId,
    name: club.name,
    shortName: club.shortName,
    colors: club.colors,
  }
}

export function ClubCrest({ club, className = 'h-12 w-12' }: { club: CrestClub; className?: string }) {
  const [failed, setFailed] = useState(false)
  const normalizedClub = normalizeClub(club)

  if (!failed) {
    return (
      <img
        src={`/images/clubs/${normalizedClub.id}.png`}
        alt={`Escudo ${normalizedClub.name}`}
        className={`${className} rounded-2xl object-cover`}
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <div
      className={`${className} grid place-items-center rounded-2xl border border-white/10`}
      style={{
        background: `linear-gradient(145deg, ${normalizedClub.colors[0]}, ${normalizedClub.colors[1]})`,
      }}
    >
      <div className="grid h-[78%] w-[72%] place-items-center rounded-[1.1rem] border border-white/20 bg-black/20 text-center font-display text-sm font-bold text-white">
        {getInitials(normalizedClub.shortName)}
      </div>
    </div>
  )
}
