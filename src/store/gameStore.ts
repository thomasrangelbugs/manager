import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { BENCH_SLOT_IDS } from '../data/formations'
import { createGalleryItems } from '../data/gallery'
import type {
  Achievement,
  AppSettings,
  ClubId,
  FinanceState,
  LiveMatchState,
  NewsItem,
  PersistedGameData,
  Player,
  PlayerRoleTag,
  PlayerStatus,
  Position,
  ToastMessage,
  TransferMarketEntry,
  TransferOffer,
  TransferRecord,
  TacticSetup,
} from '../types/game'
import { clamp, formatRound } from '../utils/format'
import {
  createClubSquad,
  createDefaultTactics,
  createOpponentProfiles,
  createTransferMarket,
  getClubById,
  getFormationDefinition,
} from '../utils/generators'
import { createSeasonSchedule, computeStandings, getFixturesForRound, getNextUserFixture, getRecentResults } from '../utils/season'
import { createLiveMatch, liveMatchToResult, progressLiveMatch, simulateFixtureFromProfiles } from '../utils/simulation'

const SAVE_VERSION = 1
const SAVE_KEY = 'arena-do-mestre-save'

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  ambientEnabled: false,
  soundVolume: 70,
  animationIntensity: 'cinematic',
}

type StoreActions = {
  toasts: ToastMessage[]
  createCareer: (coachName: string, clubId: ClubId) => void
  saveCareer: () => void
  exportSave: () => string
  importSave: (payload: string) => { ok: boolean; message: string }
  resetCareer: () => void
  dismissToast: (id: string) => void
  setSettings: (patch: Partial<AppSettings>) => void
  setFormation: (formation: TacticSetup['formation']) => void
  setMentality: (mentality: TacticSetup['mentality']) => void
  setStyle: (style: TacticSetup['style']) => void
  setSetPiece: (kind: keyof TacticSetup['setPieces'], playerId: string) => void
  assignPlayerToTarget: (playerId: string, targetId: string) => void
  clearTarget: (targetId: string) => void
  startNextMatch: () => void
  tickLiveMatch: () => void
  setMatchAdjustment: (adjustment: LiveMatchState['adjustment']) => void
  finalizeLiveMatch: () => void
  buyPlayer: (marketId: string) => void
  sellPlayer: (playerId: string) => void
  acceptOffer: (offerId: string) => void
  declineOffer: (offerId: string) => void
}

export type GameStore = PersistedGameData & StoreActions

function nowIso() {
  return new Date().toISOString()
}

function createToast(title: string, description: string, tone: ToastMessage['tone']): ToastMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    description,
    tone,
  }
}

function createAchievementSet(): Achievement[] {
  return [
    {
      id: 'first-win',
      title: 'Primeiro Impacto',
      description: 'Conquiste sua primeira vitoria na carreira.',
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: 'five-wins',
      title: 'Ritmo Forte',
      description: 'Chegue a cinco vitorias na temporada.',
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: 'first-transfer',
      title: 'Mercado Ativo',
      description: 'Feche sua primeira negociacao.',
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: 'top-four',
      title: 'Elite da Tabela',
      description: 'Entre no G4 do campeonato.',
      unlocked: false,
      unlockedAt: null,
    },
    {
      id: 'clean-sheet',
      title: 'Parede Fechada',
      description: 'Finalize uma partida sem sofrer gols.',
      unlocked: false,
      unlockedAt: null,
    },
  ]
}

function emptyData(): PersistedGameData {
  return {
    status: 'empty',
    coachName: '',
    club: null,
    opponents: createOpponentProfiles(),
    squad: [],
    tactics: null,
    fixtures: [],
    standings: [],
    liveMatch: null,
    news: [],
    transferMarket: [],
    transferHistory: [],
    transferOffers: [],
    finances: null,
    achievements: createAchievementSet(),
    gallery: createGalleryItems(),
    summary: null,
    matchHistory: [],
    settings: DEFAULT_SETTINGS,
    saveMeta: {
      version: SAVE_VERSION,
      createdAt: null,
      lastSavedAt: null,
    },
  }
}

function getSnapshot(state: GameStore): PersistedGameData {
  return {
    status: state.status,
    coachName: state.coachName,
    club: state.club,
    opponents: state.opponents,
    squad: state.squad,
    tactics: state.tactics,
    fixtures: state.fixtures,
    standings: state.standings,
    liveMatch: state.liveMatch,
    news: state.news,
    transferMarket: state.transferMarket,
    transferHistory: state.transferHistory,
    transferOffers: state.transferOffers,
    finances: state.finances,
    achievements: state.achievements,
    gallery: state.gallery,
    summary: state.summary,
    matchHistory: state.matchHistory,
    settings: state.settings,
    saveMeta: state.saveMeta,
  }
}

function touchSave<T extends PersistedGameData>(state: T): T {
  return {
    ...state,
    saveMeta: {
      ...state.saveMeta,
      version: SAVE_VERSION,
      lastSavedAt: nowIso(),
    },
  }
}

function isUnavailable(player: Player, round: number) {
  return (
    (player.injuryUntilRound !== null && round <= player.injuryUntilRound) ||
    (player.suspensionUntilRound !== null && round <= player.suspensionUntilRound)
  )
}

function getRoleTag(player: Player, starterIds: Set<string>): PlayerRoleTag {
  if (starterIds.has(player.id)) return 'titular'
  if (player.age <= 21 && player.potential - player.overall >= 5) return 'promessa'
  return 'reserva'
}

function getStatus(player: Player, starterIds: Set<string>, currentRound: number): PlayerStatus {
  if (player.injuryUntilRound !== null && currentRound <= player.injuryUntilRound) return 'lesionado'
  if (player.suspensionUntilRound !== null && currentRound <= player.suspensionUntilRound) return 'suspenso'
  return getRoleTag(player, starterIds)
}

function slotScore(player: Player, position: Position) {
  let bonus = player.position === position ? 8 : 0
  bonus += player.secondaryPosition === position ? 4 : 0
  if (position === 'RM' && player.position === 'RW') bonus += 2
  if (position === 'LM' && player.position === 'LW') bonus += 2
  if (position === 'RWB' && player.position === 'RB') bonus += 3
  if (position === 'LWB' && player.position === 'LB') bonus += 3
  return player.overall + player.form * 0.08 + player.morale * 0.05 - player.fatigue * 0.12 + bonus
}

function repairTactics(squad: Player[], tactics: TacticSetup, currentRound: number) {
  const formation = getFormationDefinition(tactics.formation)
  const starters: Record<string, string | null> = {}
  const used = new Set<string>()

  formation.slots.forEach((slot) => {
    const assignedId = tactics.starters[slot.id]
    const assignedPlayer = squad.find((player) => player.id === assignedId)
    if (assignedPlayer && !isUnavailable(assignedPlayer, currentRound) && !used.has(assignedPlayer.id)) {
      starters[slot.id] = assignedPlayer.id
      used.add(assignedPlayer.id)
      return
    }

    const best = squad
      .filter((player) => !used.has(player.id) && !isUnavailable(player, currentRound))
      .sort((a, b) => slotScore(b, slot.position) - slotScore(a, slot.position))[0]

    starters[slot.id] = best?.id ?? null
    if (best) {
      used.add(best.id)
    }
  })

  const bench = tactics.bench.filter(Boolean) as string[]
  const normalizedBench = bench
    .filter((playerId) => {
      const player = squad.find((item) => item.id === playerId)
      return player && !used.has(playerId) && !isUnavailable(player, currentRound)
    })
    .slice(0, 7)

  squad
    .filter((player) => !used.has(player.id) && !normalizedBench.includes(player.id) && !isUnavailable(player, currentRound))
    .slice(0, 7 - normalizedBench.length)
    .forEach((player) => normalizedBench.push(player.id))

  while (normalizedBench.length < 7) {
    normalizedBench.push(null as unknown as string)
  }

  const allSelected = [...Object.values(starters), ...normalizedBench].filter(Boolean) as string[]
  const fallback = allSelected[0] ?? squad[0]?.id ?? null

  return {
    ...tactics,
    starters,
    bench: normalizedBench.map((value) => value ?? null),
    setPieces: {
      captainId: allSelected.includes(tactics.setPieces.captainId ?? '') ? tactics.setPieces.captainId : fallback,
      freeKickId: allSelected.includes(tactics.setPieces.freeKickId ?? '') ? tactics.setPieces.freeKickId : fallback,
      cornerId: allSelected.includes(tactics.setPieces.cornerId ?? '') ? tactics.setPieces.cornerId : fallback,
      penaltyId: allSelected.includes(tactics.setPieces.penaltyId ?? '') ? tactics.setPieces.penaltyId : fallback,
    },
  }
}

function refreshSquadState(squad: Player[], tactics: TacticSetup, currentRound: number) {
  const starterIds = new Set(Object.values(tactics.starters).filter(Boolean) as string[])

  return squad.map((player) => {
    const roleTag = getRoleTag(player, starterIds)
    return {
      ...player,
      roleTag,
      status: getStatus(player, starterIds, currentRound),
    }
  })
}

function buildCareerNews(coachName: string, clubName: string) {
  const stamp = nowIso()
  return [
    {
      id: `news-start-${stamp}`,
      createdAt: stamp,
      type: 'board',
      title: `${coachName} assume o ${clubName}`,
      body: 'A diretoria quer um time competitivo desde a primeira rodada, com identidade clara e boa gestao de grupo.',
    },
    {
      id: `news-market-${stamp}`,
      createdAt: stamp,
      type: 'transfer',
      title: 'Janela de transferencias aberta',
      body: 'O mercado esta atento. Contratacoes certeiras e vendas bem calculadas podem mudar o rumo da temporada.',
    },
  ] satisfies NewsItem[]
}

function transferWindowOpen(round: number, totalRounds: number) {
  const mid = Math.ceil(totalRounds / 2)
  return round <= 8 || (round >= mid && round <= mid + 4)
}

export function isTransferWindowOpen(round: number, totalRounds: number) {
  return transferWindowOpen(round, totalRounds)
}

function createCareerState(coachName: string, clubId: ClubId): PersistedGameData {
  const club = getClubById(clubId)
  const squad = createClubSquad(club)
  const rawTactics = createDefaultTactics(squad, club)
  const tactics = repairTactics(squad, rawTactics, 1)
  const refreshedSquad = refreshSquadState(squad, tactics, 1)
  const opponents = createOpponentProfiles()
  const fixtures = createSeasonSchedule()
  const standings = computeStandings(fixtures, opponents)
  const payroll = refreshedSquad.reduce((sum, player) => sum + player.salary, 0)
  const createdAt = nowIso()

  return {
    status: 'active',
    coachName,
    club,
    opponents,
    squad: refreshedSquad,
    tactics,
    fixtures,
    standings,
    liveMatch: null,
    news: buildCareerNews(coachName, club.name),
    transferMarket: createTransferMarket(clubId),
    transferHistory: [],
    transferOffers: [],
    finances: {
      budget: club.budget,
      seasonRevenue: 0,
      seasonExpenses: 0,
      payroll,
      sponsorIncome: Math.round(club.budget * 0.08),
    },
    achievements: createAchievementSet(),
    gallery: createGalleryItems(),
    summary: {
      currentRound: 1,
      totalRounds: Math.max(...fixtures.map((fixture) => fixture.round)),
      recentResults: [],
    },
    matchHistory: [],
    settings: DEFAULT_SETTINGS,
    saveMeta: {
      version: SAVE_VERSION,
      createdAt,
      lastSavedAt: createdAt,
    },
  }
}

function appendNews(news: NewsItem[], item: Omit<NewsItem, 'id' | 'createdAt'>) {
  return [
    {
      ...item,
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      createdAt: nowIso(),
    },
    ...news,
  ].slice(0, 80)
}

function updateAchievements(state: PersistedGameData) {
  if (!state.club || !state.summary) return { achievements: state.achievements, news: state.news }

  const played = state.fixtures.filter(
    (fixture) =>
      fixture.played &&
      fixture.result &&
      (fixture.homeClubId === state.club?.id || fixture.awayClubId === state.club?.id),
  )
  const wins = played.filter((fixture) => {
    const result = fixture.result!
    return (
      (fixture.homeClubId === state.club?.id && result.homeScore > result.awayScore) ||
      (fixture.awayClubId === state.club?.id && result.awayScore > result.homeScore)
    )
  }).length
  const cleanSheets = played.filter((fixture) => {
    const result = fixture.result!
    return (
      (fixture.homeClubId === state.club?.id && result.awayScore === 0) ||
      (fixture.awayClubId === state.club?.id && result.homeScore === 0)
    )
  }).length
  const rank = state.standings.findIndex((entry) => entry.clubId === state.club?.id) + 1
  const conditions: Record<string, boolean> = {
    'first-win': wins >= 1,
    'five-wins': wins >= 5,
    'first-transfer': state.transferHistory.length >= 1,
    'top-four': rank > 0 && rank <= 4,
    'clean-sheet': cleanSheets >= 1,
  }

  let news = state.news
  const achievements = state.achievements.map((achievement) => {
    if (achievement.unlocked || !conditions[achievement.id]) return achievement
    news = appendNews(news, {
      type: 'achievement',
      title: `Conquista desbloqueada: ${achievement.title}`,
      body: achievement.description,
    })
    return {
      ...achievement,
      unlocked: true,
      unlockedAt: nowIso(),
    }
  })

  return { achievements, news }
}

function getUserGoals(liveMatch: LiveMatchState, clubId: ClubId) {
  return liveMatch.homeClubId === clubId ? liveMatch.homeScore : liveMatch.awayScore
}

function getOpponentGoals(liveMatch: LiveMatchState, clubId: ClubId) {
  return liveMatch.homeClubId === clubId ? liveMatch.awayScore : liveMatch.homeScore
}

function chooseWeighted(players: Player[], by: (player: Player) => number) {
  const total = players.reduce((sum, player) => sum + Math.max(1, by(player)), 0)
  let value = Math.random() * total
  for (const player of players) {
    value -= Math.max(1, by(player))
    if (value <= 0) return player
  }
  return players[0]
}

function applyPlayerDevelopment(squad: Player[], tactics: TacticSetup, clubId: ClubId, liveMatch: LiveMatchState, currentRound: number) {
  const starterIds = Object.values(tactics.starters).filter(Boolean) as string[]
  const benchIds = (tactics.bench.filter(Boolean) as string[]).slice(0, 3)
  const goalsFor = getUserGoals(liveMatch, clubId)
  const goalsAgainst = getOpponentGoals(liveMatch, clubId)
  const win = goalsFor > goalsAgainst
  const draw = goalsFor === goalsAgainst
  const participants = squad.filter((player) => starterIds.includes(player.id))
  const scorerPool = participants.filter((player) => ['ST', 'RW', 'LW', 'AM', 'CM'].includes(player.position))
  const scorers: string[] = []
  const assisters: string[] = []

  for (let index = 0; index < goalsFor; index += 1) {
    const scorer = chooseWeighted(scorerPool.length ? scorerPool : participants, (player) => player.finishing + player.form)
    const assister = chooseWeighted(
      scorerPool.filter((player) => player.id !== scorer.id).length
        ? scorerPool.filter((player) => player.id !== scorer.id)
        : participants.filter((player) => player.id !== scorer.id),
      (player) => player.passing + player.form,
    )
    scorers.push(scorer.id)
    if (assister) assisters.push(assister.id)
  }

  const userSide = liveMatch.homeClubId === clubId ? 'home' : 'away'
  const hadInjury = liveMatch.events.some((event) => event.type === 'injury' && event.side === userSide)
  const hadCard = liveMatch.events.some((event) => event.type === 'card' && event.side === userSide)
  const injuryTarget = hadInjury && participants.length ? participants[Math.floor(Math.random() * participants.length)].id : null
  const suspensionTarget = hadCard && participants.length && Math.random() > 0.76 ? participants[Math.floor(Math.random() * participants.length)].id : null

  return squad.map((player) => {
    const started = starterIds.includes(player.id)
    const subbedIn = benchIds.includes(player.id) && Math.random() > 0.5
    const played = started || subbedIn
    const next = { ...player, recentDelta: 0 }

    if (played) {
      next.appearances += 1
      next.fatigue = clamp(next.fatigue + (started ? 12 : 7), 0, 96)
      next.form = clamp(next.form + (win ? 4 : draw ? 1 : -3), 30, 99)
      next.morale = clamp(next.morale + (win ? 5 : draw ? 1 : -5), 25, 99)
      if (scorers.includes(player.id)) {
        next.goals += scorers.filter((id) => id === player.id).length
      }
      if (assisters.includes(player.id)) {
        next.assists += assisters.filter((id) => id === player.id).length
      }
      if (goalsAgainst === 0 && ['GK', 'RB', 'LB', 'CB', 'DM', 'RWB', 'LWB'].includes(player.position)) {
        next.cleanSheets += 1
      }
      if (injuryTarget === player.id) {
        next.injuryUntilRound = currentRound + Math.round(1 + Math.random() * 2)
      }
      if (suspensionTarget === player.id) {
        next.redCards += 1
        next.suspensionUntilRound = currentRound + 1
      } else if (hadCard && Math.random() > 0.64) {
        next.yellowCards += 1
      }
    } else {
      next.fatigue = clamp(next.fatigue - 7, 0, 96)
      next.form = clamp(next.form - 1, 30, 99)
      next.morale = clamp(next.morale + (win ? 1 : -1), 25, 99)
    }

    if (played && next.age <= 23 && next.potential > next.overall && next.form >= 72 && Math.random() > 0.52) {
      next.overall += 1
      next.pace = clamp(next.pace + (Math.random() > 0.5 ? 1 : 0), 30, 99)
      next.passing = clamp(next.passing + (Math.random() > 0.5 ? 1 : 0), 30, 99)
      next.finishing = clamp(next.finishing + (Math.random() > 0.5 ? 1 : 0), 18, 99)
      next.defending = clamp(next.defending + (Math.random() > 0.5 ? 1 : 0), 18, 99)
      next.physical = clamp(next.physical + (Math.random() > 0.5 ? 1 : 0), 25, 99)
      next.stamina = clamp(next.stamina + 1, 25, 99)
      next.recentDelta = 1
    } else if (played && !win && next.form < 46 && next.overall > 63 && Math.random() > 0.8) {
      next.recentDelta = -1
    }

    next.marketValue = Math.round(next.marketValue * (1 + next.recentDelta * 0.05 + (win ? 0.01 : 0)))
    return next
  })
}

function applyFinanceUpdate(finances: FinanceState, liveMatch: LiveMatchState, clubId: ClubId, currentRound: number) {
  const homeGame = liveMatch.homeClubId === clubId
  const goalsFor = getUserGoals(liveMatch, clubId)
  const goalsAgainst = getOpponentGoals(liveMatch, clubId)
  const resultBonus = goalsFor > goalsAgainst ? 3_000_000 : goalsFor === goalsAgainst ? 1_100_000 : 550_000
  const gate = homeGame ? liveMatch.attendance * 26 : 0
  const operating = Math.round(finances.payroll * 0.18 + 850_000 + currentRound * 12_000)

  return {
    ...finances,
    budget: Math.round(finances.budget + gate + resultBonus - operating),
    seasonRevenue: finances.seasonRevenue + gate + resultBonus,
    seasonExpenses: finances.seasonExpenses + operating,
  }
}

function normalizeImportedData(parsed: PersistedGameData): PersistedGameData {
  const fallback = emptyData()
  const currentRound = parsed.summary?.currentRound ?? 1
  const totalRounds = parsed.summary?.totalRounds ?? Math.max(1, ...parsed.fixtures.map((fixture) => fixture.round))
  const tactics = parsed.tactics && parsed.club ? repairTactics(parsed.squad, parsed.tactics, currentRound) : null
  const squad = tactics ? refreshSquadState(parsed.squad, tactics, currentRound) : parsed.squad
  return {
    ...fallback,
    ...parsed,
    settings: {
      ...DEFAULT_SETTINGS,
      ...parsed.settings,
    },
    gallery: parsed.gallery?.length ? parsed.gallery : createGalleryItems(),
    achievements: parsed.achievements?.length ? parsed.achievements : createAchievementSet(),
    opponents: parsed.opponents?.length ? parsed.opponents : createOpponentProfiles(),
    tactics,
    squad,
    standings:
      parsed.fixtures?.length && parsed.opponents?.length
        ? computeStandings(parsed.fixtures, parsed.opponents)
        : parsed.standings,
    summary: parsed.summary
      ? {
          ...parsed.summary,
          currentRound,
          totalRounds,
          recentResults: parsed.club ? getRecentResults(parsed.fixtures, parsed.club.id) : [],
        }
      : null,
    saveMeta: {
      ...parsed.saveMeta,
      version: SAVE_VERSION,
      lastSavedAt: nowIso(),
    },
  }
}

function createPlayerFromMarket(entry: TransferMarketEntry, clubId: ClubId): Player {
  const base = entry.overall
  const map: Record<Position, [number, number, number, number, number, number]> = {
    GK: [44, 58, 20, 74, 68, 60],
    RB: [74, 68, 38, 69, 66, 78],
    LB: [74, 68, 38, 69, 66, 78],
    CB: [59, 58, 28, 77, 75, 68],
    DM: [62, 70, 42, 73, 72, 72],
    CM: [68, 75, 55, 62, 67, 75],
    AM: [72, 78, 68, 42, 58, 70],
    RW: [82, 73, 69, 35, 56, 74],
    LW: [82, 73, 69, 35, 56, 74],
    ST: [75, 60, 79, 28, 71, 70],
    RM: [76, 71, 54, 52, 60, 76],
    LM: [76, 71, 54, 52, 60, 76],
    RWB: [78, 70, 42, 66, 65, 80],
    LWB: [78, 70, 42, 66, 65, 80],
  }
  const [pace, passing, finishing, defending, physical, stamina] = map[entry.position]

  return {
    id: `${clubId}-signing-${entry.id}`,
    clubId,
    name: entry.name,
    age: entry.age,
    position: entry.position,
    secondaryPosition: entry.secondaryPosition,
    overall: entry.overall,
    potential: entry.potential,
    pace: clamp(pace + Math.round((base - 70) * 0.35), 25, 99),
    passing: clamp(passing + Math.round((base - 70) * 0.35), 25, 99),
    finishing: clamp(finishing + Math.round((base - 70) * 0.35), 18, 99),
    defending: clamp(defending + Math.round((base - 70) * 0.35), 18, 99),
    physical: clamp(physical + Math.round((base - 70) * 0.35), 25, 99),
    stamina: clamp(stamina + Math.round((base - 70) * 0.32), 25, 99),
    morale: 72,
    form: 70,
    fatigue: 10,
    marketValue: entry.marketValue,
    salary: entry.salary,
    image: entry.image,
    roleTag: 'reserva',
    status: 'reserva',
    nationality: entry.nationality,
    dominantFoot: Math.random() > 0.28 ? 'destro' : 'canhoto',
    goals: 0,
    assists: 0,
    appearances: 0,
    cleanSheets: 0,
    yellowCards: 0,
    redCards: 0,
    history: `${entry.name} chega ao clube em negociacao recente e precisa se adaptar rapidamente ao novo ambiente.`,
    recentDelta: 0,
    injuryUntilRound: null,
    suspensionUntilRound: null,
  }
}

function buildResultNews(clubName: string, clubId: ClubId, liveMatch: LiveMatchState) {
  const goalsFor = getUserGoals(liveMatch, clubId)
  const goalsAgainst = getOpponentGoals(liveMatch, clubId)
  if (goalsFor > goalsAgainst) {
    return {
      type: 'match' as const,
      title: `${clubName} vence e ganha moral`,
      body: `${clubName} venceu por ${goalsFor} x ${goalsAgainst} e aumentou a confianca do elenco.`,
    }
  }
  if (goalsFor < goalsAgainst) {
    return {
      type: 'match' as const,
      title: `Pressao apos derrota do ${clubName}`,
      body: `O ${clubName} perdeu por ${goalsFor} x ${goalsAgainst} e agora precisa reagir na proxima rodada.`,
    }
  }
  return {
    type: 'match' as const,
    title: `Empate deixa sensacoes mistas`,
    body: `${clubName} ficou no ${goalsFor} x ${goalsAgainst} em partida intensa e segue em busca de regularidade.`,
  }
}

function generateOffer(squad: Player[], currentRound: number, totalRounds: number, existing: TransferOffer[], opponents: PersistedGameData['opponents']) {
  const active = existing.filter((offer) => offer.expiresAtRound >= currentRound)
  if (!transferWindowOpen(currentRound, totalRounds) || Math.random() < 0.55) return active

  const candidates = squad.filter(
    (player) =>
      player.status !== 'lesionado' &&
      player.marketValue > 4_000_000 &&
      !active.some((offer) => offer.playerId === player.id),
  )

  if (!candidates.length) return active
  const player = candidates[Math.floor(Math.random() * candidates.length)]
  const club = opponents.filter((opponent) => opponent.clubId !== player.clubId)[Math.floor(Math.random() * (opponents.length - 1))]
  if (!club) return active

  return [
    {
      id: `${player.id}-${currentRound}`,
      playerId: player.id,
      playerName: player.name,
      buyingClub: club.name,
      amount: Math.round(player.marketValue * (0.92 + Math.random() * 0.25)),
      expiresAtRound: currentRound + 2,
    },
    ...active,
  ].slice(0, 8)
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...emptyData(),
      toasts: [],
      dismissToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id),
        }))
      },
      createCareer: (coachName, clubId) => {
        set((state) => {
          const nextState = createCareerState(coachName.trim() || 'Tecnico', clubId)
          return {
            ...nextState,
            settings: state.settings,
            toasts: [createToast('Carreira iniciada', `${nextState.club?.name} agora esta sob seu comando.`, 'success')],
          }
        })
      },
      saveCareer: () => {
        set((state) => ({
          ...touchSave(getSnapshot(state)),
          toasts: [createToast('Jogo salvo', 'O progresso foi consolidado localmente no navegador.', 'success'), ...state.toasts].slice(0, 5),
        }))
      },
      exportSave: () => JSON.stringify(getSnapshot(get()), null, 2),
      importSave: (payload) => {
        try {
          const parsed = JSON.parse(payload) as PersistedGameData
          if (!parsed || typeof parsed !== 'object' || !('status' in parsed)) {
            throw new Error('Arquivo invalido')
          }
          const normalized = normalizeImportedData(parsed)
          set(() => ({
            ...normalized,
            toasts: [createToast('Save importado', 'A carreira foi restaurada com sucesso.', 'success')],
          }))
          return { ok: true, message: 'Save importado com sucesso.' }
        } catch {
          set((state) => ({
            toasts: [createToast('Falha ao importar', 'O arquivo nao corresponde a um save valido.', 'error'), ...state.toasts].slice(0, 5),
          }))
          return { ok: false, message: 'Arquivo invalido.' }
        }
      },
      resetCareer: () => {
        set((state) => ({
          ...emptyData(),
          settings: state.settings,
          toasts: [createToast('Carreira resetada', 'Todos os dados da carreira atual foram removidos.', 'warning')],
        }))
      },
      setSettings: (patch) => {
        set((state) => ({
          ...touchSave({
            ...getSnapshot(state),
            settings: {
              ...state.settings,
              ...patch,
            },
          }),
          toasts: state.toasts,
        }))
      },
      setFormation: (formation) => {
        set((state) => {
          if (!state.tactics || !state.summary) return state
          const repaired = repairTactics(state.squad, { ...state.tactics, formation }, state.summary.currentRound)
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics: repaired,
              squad: refreshSquadState(state.squad, repaired, state.summary.currentRound),
            }),
            toasts: [createToast('Formacao atualizada', `Time ajustado para o ${formation}.`, 'info'), ...state.toasts].slice(0, 5),
          }
        })
      },
      setMentality: (mentality) => {
        set((state) => {
          if (!state.tactics) return state
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics: {
                ...state.tactics,
                mentality,
              },
            }),
            toasts: state.toasts,
          }
        })
      },
      setStyle: (style) => {
        set((state) => {
          if (!state.tactics) return state
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics: {
                ...state.tactics,
                style,
              },
            }),
            toasts: state.toasts,
          }
        })
      },
      setSetPiece: (kind, playerId) => {
        set((state) => {
          if (!state.tactics) return state
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics: {
                ...state.tactics,
                setPieces: {
                  ...state.tactics.setPieces,
                  [kind]: playerId,
                },
              },
            }),
            toasts: state.toasts,
          }
        })
      },
      assignPlayerToTarget: (playerId, targetId) => {
        set((state) => {
          if (!state.tactics || !state.summary) return state
          const player = state.squad.find((item) => item.id === playerId)
          if (!player || isUnavailable(player, state.summary.currentRound)) return state

          const starters = { ...state.tactics.starters }
          const bench = [...state.tactics.bench]
          const originStarter = Object.entries(starters).find(([, value]) => value === playerId)?.[0] ?? null
          const originBench = bench.findIndex((value) => value === playerId)
          const targetBenchIndex = BENCH_SLOT_IDS.indexOf(targetId)
          const displaced =
            targetBenchIndex >= 0 ? bench[targetBenchIndex] : (starters[targetId as keyof typeof starters] ?? null)

          if (originStarter) starters[originStarter] = null
          if (originBench >= 0) bench[originBench] = null

          if (targetBenchIndex >= 0) {
            bench[targetBenchIndex] = playerId
          } else {
            starters[targetId] = playerId
          }

          if (displaced && displaced !== playerId) {
            if (originStarter) {
              starters[originStarter] = displaced
            } else if (originBench >= 0) {
              bench[originBench] = displaced
            } else {
              const firstEmpty = bench.findIndex((value) => value === null)
              if (firstEmpty >= 0) bench[firstEmpty] = displaced
            }
          }

          const tactics = {
            ...state.tactics,
            starters,
            bench,
          }
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics,
              squad: refreshSquadState(state.squad, tactics, state.summary.currentRound),
            }),
            toasts: state.toasts,
          }
        })
      },
      clearTarget: (targetId) => {
        set((state) => {
          if (!state.tactics || !state.summary) return state
          if (BENCH_SLOT_IDS.includes(targetId)) {
            const benchIndex = BENCH_SLOT_IDS.indexOf(targetId)
            const bench = [...state.tactics.bench]
            bench[benchIndex] = null
            const tactics = { ...state.tactics, bench }
            return {
              ...touchSave({
                ...getSnapshot(state),
                tactics,
                squad: refreshSquadState(state.squad, tactics, state.summary.currentRound),
              }),
              toasts: state.toasts,
            }
          }

          const tactics = {
            ...state.tactics,
            starters: {
              ...state.tactics.starters,
              [targetId]: null,
            },
          }
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics,
              squad: refreshSquadState(state.squad, tactics, state.summary.currentRound),
            }),
            toasts: state.toasts,
          }
        })
      },
      startNextMatch: () => {
        set((state) => {
          if (!state.club || !state.tactics || !state.summary) return state
          const repairedTactics = repairTactics(state.squad, state.tactics, state.summary.currentRound)
          const fixture = getNextUserFixture(state.fixtures, state.club.id, state.summary.currentRound)
          if (!fixture) {
            return {
              ...state,
              toasts: [createToast('Temporada concluida', 'Nao ha mais partidas agendadas nesta campanha.', 'info'), ...state.toasts].slice(0, 5),
            }
          }
          const opponentId = fixture.homeClubId === state.club.id ? fixture.awayClubId : fixture.homeClubId
          const opponent = state.opponents.find((item) => item.clubId === opponentId)
          if (!opponent) return state
          return {
            ...touchSave({
              ...getSnapshot(state),
              tactics: repairedTactics,
              squad: refreshSquadState(state.squad, repairedTactics, state.summary.currentRound),
              liveMatch: createLiveMatch(fixture, state.club, opponent, state.squad),
            }),
            toasts: state.toasts,
          }
        })
      },
      tickLiveMatch: () => {
        set((state) => {
          if (!state.liveMatch || !state.club || !state.tactics || !state.summary) return state
          if (state.liveMatch.isComplete || !state.liveMatch.isRunning) return state
          const fixture = state.fixtures.find((item) => item.id === state.liveMatch?.fixtureId)
          if (!fixture) return state
          const opponentId = fixture.homeClubId === state.club.id ? fixture.awayClubId : fixture.homeClubId
          const opponent = state.opponents.find((item) => item.clubId === opponentId)
          if (!opponent) return state
          return {
            ...state,
            liveMatch: progressLiveMatch(state.liveMatch, state.club, opponent, state.squad, state.tactics),
          }
        })
      },
      setMatchAdjustment: (adjustment) => {
        set((state) => ({
          ...state,
          liveMatch: state.liveMatch
            ? {
                ...state.liveMatch,
                adjustment,
              }
            : null,
        }))
      },
      finalizeLiveMatch: () => {
        set((state) => {
          if (!state.liveMatch || !state.club || !state.tactics || !state.summary || !state.finances) return state
          const liveMatch = state.liveMatch
          const fixture = state.fixtures.find((item) => item.id === liveMatch.fixtureId)
          if (!fixture) return state
          const result = liveMatchToResult(liveMatch)
          const fixtureRound = fixture.round
          let fixtures = state.fixtures.map((item) =>
            item.id === fixture.id
              ? {
                  ...item,
                  played: true,
                  result,
                }
              : item,
          )

          getFixturesForRound(fixtures, fixtureRound).forEach((roundFixture) => {
            if (roundFixture.played) return
            const home = state.opponents.find((opponent) => opponent.clubId === roundFixture.homeClubId)
            const away = state.opponents.find((opponent) => opponent.clubId === roundFixture.awayClubId)
            if (!home || !away) return
            const aiResult = simulateFixtureFromProfiles(home, away)
            fixtures = fixtures.map((item) =>
              item.id === roundFixture.id
                ? {
                    ...item,
                    played: true,
                    result: aiResult,
                  }
                : item,
            )
          })

          const updatedSquad = applyPlayerDevelopment(state.squad, state.tactics, state.club.id, liveMatch, fixtureRound)
          const nextRound = Math.min(state.summary.currentRound + 1, state.summary.totalRounds)
          const repairedTactics = repairTactics(updatedSquad, state.tactics, nextRound)
          const squad = refreshSquadState(updatedSquad, repairedTactics, nextRound)
          const standings = computeStandings(fixtures, state.opponents)
          const finances = applyFinanceUpdate(state.finances, liveMatch, state.club.id, fixtureRound)
          let news = appendNews(state.news, buildResultNews(state.club.name, state.club.id, liveMatch))
          if (liveMatch.events.some((event) => event.type === 'injury')) {
            news = appendNews(news, {
              type: 'injury',
              title: 'Departamento medico em alerta',
              body: 'Uma ocorrencia fisica durante a partida exige atencao para a proxima rodada.',
            })
          }
          const userGoals = getUserGoals(liveMatch, state.club.id)
          const opponentGoals = getOpponentGoals(liveMatch, state.club.id)
          const opponentName = liveMatch.homeClubId === state.club.id ? liveMatch.awayName : liveMatch.homeName
          const resultSound = userGoals > opponentGoals ? 'Vitoria' : userGoals < opponentGoals ? 'Derrota' : 'Empate'
          const offers = generateOffer(squad, nextRound, state.summary.totalRounds, state.transferOffers, state.opponents)
          const snapshot = touchSave({
            ...getSnapshot(state),
            fixtures,
            standings,
            squad,
            tactics: repairedTactics,
            finances,
            news,
            transferOffers: offers,
            summary: {
              ...state.summary,
              currentRound: nextRound,
              recentResults: getRecentResults(fixtures, state.club.id),
            },
            liveMatch: null,
            matchHistory: [...state.matchHistory, result].slice(-32),
          })
          const unlocked = updateAchievements(snapshot)

          return {
            ...snapshot,
            achievements: unlocked.achievements,
            news: unlocked.news,
            toasts: [
              createToast(
                resultSound,
                `${state.club.name} ${userGoals} x ${opponentGoals} ${opponentName}`,
                resultSound === 'Vitoria' ? 'success' : resultSound === 'Derrota' ? 'error' : 'info',
              ),
              ...state.toasts,
            ].slice(0, 5),
          }
        })
      },
      buyPlayer: (marketId) => {
        set((state) => {
          if (!state.club || !state.summary || !state.finances || !state.tactics) return state
          if (!transferWindowOpen(state.summary.currentRound, state.summary.totalRounds)) {
            return {
              ...state,
              toasts: [createToast('Janela fechada', 'Negociacoes so podem ocorrer durante a janela ativa.', 'warning'), ...state.toasts].slice(0, 5),
            }
          }
          const entry = state.transferMarket.find((item) => item.id === marketId)
          if (!entry) return state
          if (state.finances.budget < entry.askingPrice) {
            return {
              ...state,
              toasts: [createToast('Caixa insuficiente', 'O orcamento atual nao comporta esta operacao.', 'error'), ...state.toasts].slice(0, 5),
            }
          }

          const newPlayer = createPlayerFromMarket(entry, state.club.id)
          const nextSquad = [...state.squad, newPlayer].sort((a, b) => b.overall - a.overall)
          const tactics = repairTactics(nextSquad, state.tactics, state.summary.currentRound)
          const squad = refreshSquadState(nextSquad, tactics, state.summary.currentRound)
          const transferHistory: TransferRecord[] = [
            {
              id: `${entry.id}-in`,
              type: 'in',
              playerName: entry.name,
              fee: entry.askingPrice,
              clubName: entry.clubName,
              dateLabel: formatRound(state.summary.currentRound),
            },
            ...state.transferHistory,
          ]
          const finances = {
            ...state.finances,
            budget: state.finances.budget - entry.askingPrice,
            seasonExpenses: state.finances.seasonExpenses + entry.askingPrice,
            payroll: state.finances.payroll + entry.salary,
          }
          const news = appendNews(state.news, {
            type: 'transfer',
            title: `${entry.name} reforca o elenco`,
            body: `${entry.name} chega do mercado por ${entry.askingPrice.toLocaleString('pt-BR')} e amplia as opcoes do tecnico.`,
          })
          const snapshot = touchSave({
            ...getSnapshot(state),
            squad,
            tactics,
            transferHistory,
            transferMarket: state.transferMarket.filter((item) => item.id !== marketId),
            finances,
            news,
          })
          const unlocked = updateAchievements(snapshot)

          return {
            ...snapshot,
            achievements: unlocked.achievements,
            news: unlocked.news,
            toasts: [createToast('Contratacao confirmada', `${entry.name} assinou com o clube.`, 'success'), ...state.toasts].slice(0, 5),
          }
        })
      },
      sellPlayer: (playerId) => {
        set((state) => {
          if (!state.club || !state.summary || !state.finances || !state.tactics) return state
          if (!transferWindowOpen(state.summary.currentRound, state.summary.totalRounds)) {
            return {
              ...state,
              toasts: [createToast('Janela fechada', 'As vendas tambem dependem da janela de transferencias.', 'warning'), ...state.toasts].slice(0, 5),
            }
          }
          const player = state.squad.find((item) => item.id === playerId)
          if (!player || state.squad.length <= 18) return state
          const buyer = state.opponents.filter((opponent) => opponent.clubId !== state.club?.id)[Math.floor(Math.random() * (state.opponents.length - 1))]
          const fee = Math.round(player.marketValue * (0.88 + Math.random() * 0.16))
          const nextSquad = state.squad.filter((item) => item.id !== playerId)
          const tactics = repairTactics(nextSquad, state.tactics, state.summary.currentRound)
          const squad = refreshSquadState(nextSquad, tactics, state.summary.currentRound)
          const transferHistory: TransferRecord[] = [
            {
              id: `${player.id}-out`,
              type: 'out',
              playerName: player.name,
              fee,
              clubName: buyer?.name ?? 'Clube externo',
              dateLabel: formatRound(state.summary.currentRound),
            },
            ...state.transferHistory,
          ]
          const finances = {
            ...state.finances,
            budget: state.finances.budget + fee,
            seasonRevenue: state.finances.seasonRevenue + fee,
            payroll: state.finances.payroll - player.salary,
          }
          const news = appendNews(state.news, {
            type: 'transfer',
            title: `${player.name} deixa o clube`,
            body: `${player.name} foi negociado por ${fee.toLocaleString('pt-BR')} e abre espaco para novas decisoes.`,
          })
          const snapshot = touchSave({
            ...getSnapshot(state),
            squad,
            tactics,
            transferHistory,
            finances,
            news,
            transferOffers: state.transferOffers.filter((offer) => offer.playerId !== playerId),
          })
          const unlocked = updateAchievements(snapshot)

          return {
            ...snapshot,
            achievements: unlocked.achievements,
            news: unlocked.news,
            toasts: [createToast('Venda concluida', `${player.name} foi vendido.`, 'success'), ...state.toasts].slice(0, 5),
          }
        })
      },
      acceptOffer: (offerId) => {
        set((state) => {
          const offer = state.transferOffers.find((item) => item.id === offerId)
          if (!offer) return state
          const player = state.squad.find((item) => item.id === offer.playerId)
          if (!player || !state.club || !state.summary || !state.finances || !state.tactics) return state
          const nextSquad = state.squad.filter((item) => item.id !== player.id)
          const tactics = repairTactics(nextSquad, state.tactics, state.summary.currentRound)
          const squad = refreshSquadState(nextSquad, tactics, state.summary.currentRound)
          const transferHistory: TransferRecord[] = [
            {
              id: `${offer.id}-accepted`,
              type: 'out',
              playerName: offer.playerName,
              fee: offer.amount,
              clubName: offer.buyingClub,
              dateLabel: formatRound(state.summary.currentRound),
            },
            ...state.transferHistory,
          ]
          const finances = {
            ...state.finances,
            budget: state.finances.budget + offer.amount,
            seasonRevenue: state.finances.seasonRevenue + offer.amount,
            payroll: state.finances.payroll - player.salary,
          }
          const snapshot = touchSave({
            ...getSnapshot(state),
            squad,
            tactics,
            transferHistory,
            finances,
            transferOffers: state.transferOffers.filter((item) => item.id !== offerId),
          })
          const unlocked = updateAchievements(snapshot)

          return {
            ...snapshot,
            achievements: unlocked.achievements,
            news: appendNews(unlocked.news, {
              type: 'transfer',
              title: `${offer.playerName} acertou saida`,
              body: `${offer.buyingClub} pagou ${offer.amount.toLocaleString('pt-BR')} para levar o atleta.`,
            }),
            toasts: [createToast('Proposta aceita', `${offer.playerName} foi negociado com ${offer.buyingClub}.`, 'success'), ...state.toasts].slice(0, 5),
          }
        })
      },
      declineOffer: (offerId) => {
        set((state) => ({
          ...touchSave({
            ...getSnapshot(state),
            transferOffers: state.transferOffers.filter((offer) => offer.id !== offerId),
          }),
          toasts: [createToast('Proposta recusada', 'A diretoria decidiu manter o atleta no elenco.', 'info'), ...state.toasts].slice(0, 5),
        }))
      },
    }),
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => getSnapshot(state),
    },
  ),
)
