import { CLUBS } from '../data/clubs'
import { FORMATIONS } from '../data/formations'
import { FIRST_NAMES, LAST_NAMES, NATIONALITIES } from '../data/names'
import type {
  ClubId,
  ClubTemplate,
  FormationDefinition,
  OpponentProfile,
  Player,
  Position,
  TacticSetup,
  TransferMarketEntry,
} from '../types/game'
import { clamp, slugify } from './format'

const POSITION_POOL: Array<{ position: Position; qty: number }> = [
  { position: 'GK', qty: 3 },
  { position: 'RB', qty: 2 },
  { position: 'LB', qty: 2 },
  { position: 'CB', qty: 4 },
  { position: 'DM', qty: 3 },
  { position: 'CM', qty: 4 },
  { position: 'AM', qty: 2 },
  { position: 'RW', qty: 2 },
  { position: 'LW', qty: 2 },
  { position: 'ST', qty: 2 },
]

const POSITION_BASE: Record<
  Position,
  { pace: number; passing: number; finishing: number; defending: number; physical: number; stamina: number }
> = {
  GK: { pace: 42, passing: 58, finishing: 18, defending: 72, physical: 66, stamina: 58 },
  RB: { pace: 72, passing: 67, finishing: 38, defending: 67, physical: 66, stamina: 76 },
  LB: { pace: 71, passing: 66, finishing: 36, defending: 67, physical: 66, stamina: 76 },
  CB: { pace: 58, passing: 58, finishing: 28, defending: 76, physical: 74, stamina: 67 },
  DM: { pace: 60, passing: 68, finishing: 39, defending: 72, physical: 72, stamina: 71 },
  CM: { pace: 66, passing: 74, finishing: 54, defending: 61, physical: 66, stamina: 74 },
  AM: { pace: 72, passing: 77, finishing: 67, defending: 41, physical: 56, stamina: 69 },
  RW: { pace: 80, passing: 72, finishing: 68, defending: 37, physical: 54, stamina: 72 },
  LW: { pace: 80, passing: 72, finishing: 68, defending: 37, physical: 54, stamina: 72 },
  ST: { pace: 74, passing: 60, finishing: 78, defending: 28, physical: 70, stamina: 68 },
  RM: { pace: 74, passing: 68, finishing: 52, defending: 52, physical: 60, stamina: 74 },
  LM: { pace: 74, passing: 68, finishing: 52, defending: 52, physical: 60, stamina: 74 },
  RWB: { pace: 76, passing: 68, finishing: 42, defending: 64, physical: 64, stamina: 80 },
  LWB: { pace: 76, passing: 68, finishing: 42, defending: 64, physical: 64, stamina: 80 },
}

const SECONDARY_POSITION: Record<Position, Position | null> = {
  GK: null,
  RB: 'RWB',
  LB: 'LWB',
  CB: 'DM',
  DM: 'CM',
  CM: 'AM',
  AM: 'CM',
  RW: 'RM',
  LW: 'LM',
  ST: 'AM',
  RM: 'RW',
  LM: 'LW',
  RWB: 'RB',
  LWB: 'LB',
}

function seededNumber(seed: string) {
  let h = 2166136261
  for (let index = 0; index < seed.length; index += 1) {
    h ^= seed.charCodeAt(index)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function randomFromSeed(seed: string) {
  let state = seededNumber(seed)
  return () => {
    state = (1664525 * state + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function pick<T>(items: T[], random: () => number) {
  return items[Math.floor(random() * items.length)]
}

function buildName(random: () => number) {
  return `${pick(FIRST_NAMES, random)} ${pick(LAST_NAMES, random)}`
}

function buildOverall(position: Position, clubBias: number, random: () => number) {
  const positionalBoost = ['GK', 'CB', 'DM', 'ST'].includes(position) ? 1.4 : 0
  return clamp(Math.round(clubBias - 7 + random() * 14 + positionalBoost), 61, 89)
}

function buildAttributes(position: Position, overall: number, random: () => number) {
  const base = POSITION_BASE[position]
  return {
    pace: clamp(Math.round(base.pace + (overall - 70) * 0.45 + random() * 8 - 4), 40, 96),
    passing: clamp(Math.round(base.passing + (overall - 70) * 0.4 + random() * 8 - 4), 34, 95),
    finishing: clamp(Math.round(base.finishing + (overall - 70) * 0.4 + random() * 10 - 5), 18, 95),
    defending: clamp(Math.round(base.defending + (overall - 70) * 0.4 + random() * 10 - 5), 18, 96),
    physical: clamp(Math.round(base.physical + (overall - 70) * 0.4 + random() * 8 - 4), 35, 95),
    stamina: clamp(Math.round(base.stamina + (overall - 70) * 0.36 + random() * 8 - 4), 42, 94),
  }
}

function buildMarketValue(overall: number, age: number, potential: number) {
  const ageModifier = age <= 22 ? 1.15 : age >= 31 ? 0.82 : 1
  const potentialModifier = 1 + (potential - overall) * 0.015
  return Math.round((overall ** 2.25) * 900 * ageModifier * potentialModifier)
}

export function getClubById(clubId: ClubId) {
  return CLUBS.find((club) => club.id === clubId) ?? CLUBS[0]
}

export function createClubSquad(club: ClubTemplate) {
  const random = randomFromSeed(`${club.id}-squad`)
  const squad: Player[] = []
  let order = 0

  POSITION_POOL.forEach(({ position, qty }) => {
    for (let index = 0; index < qty; index += 1) {
      const overall = buildOverall(position, club.strengthBias, random)
      const age = clamp(Math.round(18 + random() * 16), 17, 35)
      const potential = clamp(overall + Math.round(random() * 7) + (age <= 22 ? 6 : 0), overall + 1, 92)
      const attributes = buildAttributes(position, overall, random)
      const name = buildName(random)
      const imageSlug = slugify(name)

      squad.push({
        id: `${club.id}-${position.toLowerCase()}-${index + 1}`,
        clubId: club.id,
        name,
        age,
        position,
        secondaryPosition: SECONDARY_POSITION[position],
        overall,
        potential,
        ...attributes,
        morale: clamp(Math.round(60 + random() * 28), 45, 92),
        form: clamp(Math.round(58 + random() * 30), 45, 92),
        fatigue: clamp(Math.round(8 + random() * 18), 0, 45),
        marketValue: buildMarketValue(overall, age, potential),
        salary: Math.round(45_000 + overall * 4_400 + random() * 25_000),
        image: `/images/players/${imageSlug}.png`,
        roleTag: order < 11 ? 'titular' : age <= 21 && potential - overall >= 5 ? 'promessa' : 'reserva',
        status: order < 11 ? 'titular' : age <= 21 && potential - overall >= 5 ? 'promessa' : 'reserva',
        nationality: pick(NATIONALITIES, random),
        dominantFoot: random() > 0.25 ? 'destro' : 'canhoto',
        goals: 0,
        assists: 0,
        appearances: 0,
        cleanSheets: 0,
        yellowCards: 0,
        redCards: 0,
        history: `${name} surgiu em um contexto competitivo e chega para cumprir papel importante no projeto ${club.name}.`,
        recentDelta: 0,
        injuryUntilRound: null,
        suspensionUntilRound: null,
      })

      order += 1
    }
  })

  return squad.sort((a, b) => b.overall - a.overall)
}

export function createOpponentProfiles() {
  return CLUBS.map<OpponentProfile>((club) => ({
    clubId: club.id,
    name: club.name,
    shortName: club.shortName,
    colors: club.colors,
    stadium: club.stadium,
    reputation: club.reputation,
    strength: club.strengthBias,
    defaultStyle: club.defaultStyle,
  }))
}

export function getFormationDefinition(key: string) {
  return FORMATIONS.find((formation) => formation.key === key) ?? FORMATIONS[0]
}

function isAvailable(player: Player, round: number) {
  return !(
    (player.injuryUntilRound !== null && round <= player.injuryUntilRound) ||
    (player.suspensionUntilRound !== null && round <= player.suspensionUntilRound)
  )
}

function scoreForSlot(player: Player, slot: FormationDefinition['slots'][number]) {
  let bonus = player.position === slot.position ? 8 : 0
  bonus += player.secondaryPosition === slot.position ? 4 : 0
  if (slot.position === 'RM' && player.position === 'RW') bonus += 2
  if (slot.position === 'LM' && player.position === 'LW') bonus += 2
  if (slot.position === 'RWB' && player.position === 'RB') bonus += 3
  if (slot.position === 'LWB' && player.position === 'LB') bonus += 3
  return player.overall + bonus + player.form * 0.08 + player.morale * 0.04 - player.fatigue * 0.12
}

export function createDefaultTactics(squad: Player[], club: ClubTemplate): TacticSetup {
  const formation = getFormationDefinition('4-3-3')
  const starters: Record<string, string | null> = {}
  const used = new Set<string>()

  formation.slots.forEach((slot) => {
    const best = squad
      .filter((player) => !used.has(player.id) && isAvailable(player, 1))
      .sort((a, b) => scoreForSlot(b, slot) - scoreForSlot(a, slot))[0]

    starters[slot.id] = best?.id ?? null
    if (best) {
      used.add(best.id)
    }
  })

  const bench: Array<string | null> = squad
    .filter((player) => !used.has(player.id))
    .slice(0, 7)
    .map((player) => player.id)

  while (bench.length < 7) {
    bench.push(null)
  }

  const attackers = squad
    .filter((player) => ['ST', 'AM', 'RW', 'LW'].includes(player.position))
    .sort((a, b) => b.finishing + b.passing - (a.finishing + a.passing))

  return {
    formation: formation.key,
    mentality: 'equilibrada',
    style: club.defaultStyle,
    starters,
    bench,
    setPieces: {
      captainId: squad[0]?.id ?? null,
      freeKickId: attackers[0]?.id ?? squad[0]?.id ?? null,
      cornerId: attackers[1]?.id ?? squad[1]?.id ?? null,
      penaltyId: attackers[0]?.id ?? squad[0]?.id ?? null,
    },
  }
}

export function createTransferMarket(excludedClubId: ClubId) {
  const profiles = CLUBS.filter((club) => club.id !== excludedClubId)
  return profiles.flatMap<TransferMarketEntry>((club, clubIndex) => {
    const random = randomFromSeed(`${club.id}-market`)
    return Array.from({ length: 5 }, (_, index) => {
      const position = pick(['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'] as Position[], random)
      const overall = clamp(Math.round(67 + random() * 15 + (clubIndex % 4)), 63, 88)
      const age = clamp(Math.round(18 + random() * 16), 18, 34)
      const potential = clamp(overall + Math.round(random() * 8), overall + 1, 91)
      const name = buildName(random)
      const imageSlug = slugify(name)
      const marketValue = buildMarketValue(overall, age, potential)
      const freeAgent = random() > 0.82

      return {
        id: `${club.id}-market-${index + 1}`,
        name,
        age,
        clubName: freeAgent ? 'Livre no mercado' : club.name,
        position,
        secondaryPosition: SECONDARY_POSITION[position],
        overall,
        potential,
        marketValue,
        askingPrice: freeAgent ? Math.round(marketValue * 0.66) : Math.round(marketValue * (1.05 + random() * 0.18)),
        salary: Math.round(38_000 + overall * 3_100 + random() * 15_000),
        nationality: pick(NATIONALITIES, random),
        image: `/images/players/${imageSlug}.png`,
        freeAgent,
      }
    })
  })
}
