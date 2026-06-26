import { FORMATIONS } from '../data/formations'
import type {
  ClubTemplate,
  Fixture,
  FixtureResult,
  InMatchAdjustment,
  LiveMatchState,
  MatchEvent,
  Mentality,
  OpponentProfile,
  PlayStyle,
  Player,
  TacticSetup,
} from '../types/game'
import { clamp } from './format'

type TeamMetrics = {
  name: string
  attack: number
  control: number
  defense: number
  cohesion: number
  rating: number
}

type TickProfile = {
  targetPossession: number
  shotsExpected: number
  foulsExpected: number
  cornersExpected: number
  yellowRate: number
  redRate: number
  shotAccuracy: number
  shotQuality: number
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1)
}

function getPlayerScore(player: Player) {
  return player.overall + player.form * 0.18 + player.morale * 0.12 - player.fatigue * 0.14
}

function styleBonus(style: PlayStyle) {
  switch (style) {
    case 'posse de bola':
      return { attack: 1.5, control: 6, defense: 0.5 }
    case 'contra-ataque':
      return { attack: 3, control: -2, defense: 2.5 }
    case 'pressao alta':
      return { attack: 2.5, control: 2, defense: 2 }
    case 'jogo pelas laterais':
      return { attack: 2, control: 1, defense: 1 }
  }
}

function mentalityBonus(mentality: Mentality) {
  switch (mentality) {
    case 'defensiva':
      return { attack: -3, control: 0, defense: 5 }
    case 'ofensiva':
      return { attack: 4.5, control: 0.5, defense: -3.5 }
    default:
      return { attack: 1, control: 1, defense: 1 }
  }
}

function adjustmentBonus(adjustment: InMatchAdjustment) {
  switch (adjustment) {
    case 'attack':
      return { attack: 4.5, control: 1, defense: -2.5 }
    case 'hold':
      return { attack: -3.5, control: -0.5, defense: 4 }
    default:
      return { attack: 0, control: 0, defense: 0 }
  }
}

function createEvent(minute: number, text: string, side: MatchEvent['side'], type: MatchEvent['type']) {
  return { minute, text, side, type }
}

function pickLineupPlayers(squad: Player[], tactics: TacticSetup) {
  const formation = FORMATIONS.find((item) => item.key === tactics.formation) ?? FORMATIONS[0]
  return formation.slots
    .map((slot) => squad.find((candidate) => candidate.id === tactics.starters[slot.id]))
    .filter(Boolean) as Player[]
}

export function calculateUserTeamMetrics(squad: Player[], tactics: TacticSetup, club: ClubTemplate) {
  const lineup = pickLineupPlayers(squad, tactics)
  const defenseGroup = lineup.filter((player) =>
    ['GK', 'RB', 'LB', 'CB', 'DM', 'RWB', 'LWB'].includes(player.position),
  )
  const attackGroup = lineup.filter((player) =>
    ['AM', 'RW', 'LW', 'ST', 'RM', 'LM'].includes(player.position),
  )
  const midfieldGroup = lineup.filter((player) =>
    ['DM', 'CM', 'AM', 'RM', 'LM'].includes(player.position),
  )
  const rawBonus = styleBonus(tactics.style)
  const tacticBonus = mentalityBonus(tactics.mentality)

  return {
    name: club.name,
    attack:
      average(
        attackGroup.map(
          (player) => (player.finishing + player.pace + player.passing + getPlayerScore(player)) / 4,
        ),
      ) +
      rawBonus.attack +
      tacticBonus.attack,
    control:
      average(
        midfieldGroup.map(
          (player) => (player.passing + player.stamina + player.physical + getPlayerScore(player)) / 4,
        ),
      ) +
      rawBonus.control +
      tacticBonus.control,
    defense:
      average(
        defenseGroup.map(
          (player) => (player.defending + player.physical + player.stamina + getPlayerScore(player)) / 4,
        ),
      ) +
      rawBonus.defense +
      tacticBonus.defense,
    cohesion: average(
      lineup.map((player) => player.morale * 0.45 + player.form * 0.35 + (100 - player.fatigue) * 0.2),
    ),
    rating: average(lineup.map((player) => player.overall)),
  } satisfies TeamMetrics
}

export function createAiProfile(opponent: OpponentProfile) {
  return {
    name: opponent.name,
    attack: opponent.strength + 1.5,
    control: opponent.strength,
    defense: opponent.strength + 1.5,
    cohesion: opponent.reputation,
    rating: opponent.strength,
  } satisfies TeamMetrics
}

function deriveTickProfile(
  team: TeamMetrics,
  opponent: TeamMetrics,
  homeAdvantage: number,
  adjustment: InMatchAdjustment,
) {
  const adjust = adjustmentBonus(adjustment)
  const attack = team.attack + adjust.attack
  const control = team.control + adjust.control
  const defense = team.defense + adjust.defense
  const attackEdge = attack - opponent.defense
  const controlEdge = control - opponent.control
  const defensiveBalance = defense - opponent.attack
  const pressure = attackEdge * 0.14 + controlEdge * 0.08 + defensiveBalance * 0.04 + homeAdvantage

  return {
    targetPossession: clamp(50 + controlEdge * 0.22 + homeAdvantage * 1.2, 38, 62),
    shotsExpected: clamp(9.3 + pressure * 0.24 + (attack - 70) * 0.05, 6, 18),
    foulsExpected: clamp(10 + (opponent.control - control) * 0.08 + (adjustment === 'attack' ? 1.2 : 0), 7, 18),
    cornersExpected: clamp(3 + pressure * 0.08 + (adjustment === 'attack' ? 0.8 : 0), 2, 8.5),
    yellowRate: clamp(0.18 + (adjustment === 'attack' ? 0.03 : 0) + (opponent.control > control ? 0.02 : 0), 0.12, 0.38),
    redRate: clamp(0.015 + (adjustment === 'attack' ? 0.01 : 0), 0.01, 0.05),
    shotAccuracy: clamp(0.29 + attackEdge * 0.004 + controlEdge * 0.002, 0.22, 0.56),
    shotQuality: clamp(0.09 + attackEdge * 0.0024 + controlEdge * 0.0009, 0.06, 0.29),
  } satisfies TickProfile
}

function rollCount(probability: number, burstProbability = 0) {
  let count = 0
  if (Math.random() < probability) count += 1
  if (count && burstProbability > 0 && Math.random() < burstProbability) count += 1
  return count
}

function maybePlayerName(players: Player[], filter?: (player: Player) => boolean) {
  const pool = filter ? players.filter(filter) : players
  return pool[Math.floor(Math.random() * pool.length)]?.name
}

function commentaryForState(minute: number, homeName: string, awayName: string, adjustment: InMatchAdjustment) {
  if (adjustment === 'attack') {
    return `${minute}' ${homeName} sobe as linhas e acelera a circulacao tentando empurrar o rival.`
  }
  if (adjustment === 'hold') {
    return `${minute}' A equipe baixa o bloco e tenta tirar ritmo de ${awayName}.`
  }

  const templates = [
    `${minute}' Jogo estudado no meio-campo, com mais disputa por espaco do que finalizacoes claras.`,
    `${minute}' As duas equipes alternam posse e transicao, sem perder a organizacao.`,
    `${minute}' O jogo pede paciencia. Quem achar o passe vertical primeiro pode mudar o roteiro.`,
    `${minute}' A partida segue competitiva, com marcacao encaixada e poucas brechas reais.`,
  ]

  return templates[minute % templates.length]
}

function simulateShotsForSide(
  side: 'home' | 'away',
  eventMinute: number,
  stepMinutes: number,
  teamName: string,
  profile: TickProfile,
  attackers: Player[],
) {
  const shots = rollCount(
    clamp(profile.shotsExpected / 90 * stepMinutes, 0.08, 0.72),
    0.22,
  )
  if (!shots) {
    return {
      shots: 0,
      shotsOnTarget: 0,
      xg: 0,
      goals: 0,
      corners: 0,
      events: [] as MatchEvent[],
    }
  }

  let shotsOnTarget = 0
  let xg = 0
  let goals = 0
  let corners = 0
  const events: MatchEvent[] = []

  for (let index = 0; index < shots; index += 1) {
    const shotXg = clamp(profile.shotQuality + Math.random() * 0.12 - 0.03, 0.03, 0.42)
    const onTarget = Math.random() < clamp(profile.shotAccuracy + shotXg * 0.6, 0.18, 0.6)
    const scorer = maybePlayerName(
      attackers,
      (player) => ['ST', 'RW', 'LW', 'AM', 'CM'].includes(player.position),
    )

    xg += shotXg

    if (onTarget) {
      shotsOnTarget += 1
      if (Math.random() < clamp(shotXg * 1.55 + 0.03, 0.05, 0.5)) {
        goals += 1
        events.push(
          createEvent(
            eventMinute,
            `${eventMinute}' Gol do ${teamName}. ${scorer ?? 'O ataque'} encontra espaco e conclui com precisao.`,
            side,
            'goal',
          ),
        )
      } else if (shotXg >= 0.18) {
        events.push(
          createEvent(
            eventMinute,
            `${eventMinute}' Chance clara para ${teamName}, mas o goleiro evita o gol.`,
            side,
            'chance',
          ),
        )
      }
    } else if (
      Math.random() <
      clamp(profile.cornersExpected / Math.max(profile.shotsExpected, 1) + shotXg * 0.4, 0.14, 0.45)
    ) {
      corners += 1
      events.push(
        createEvent(
          eventMinute,
          `${eventMinute}' ${teamName} pressiona e ganha escanteio apos finalizacao desviada.`,
          side,
          'corner',
        ),
      )
    }
  }

  return {
    shots,
    shotsOnTarget,
    xg,
    goals,
    corners,
    events,
  }
}

function simulateDiscipline(
  side: 'home' | 'away',
  eventMinute: number,
  stepMinutes: number,
  teamName: string,
  profile: TickProfile,
) {
  const foulCount = rollCount(
    clamp(profile.foulsExpected / 90 * stepMinutes, 0.1, 0.78),
    0.2,
  )
  const events: MatchEvent[] = []
  let yellowCards = 0
  let redCards = 0

  if (foulCount > 0 && Math.random() < 0.38) {
    events.push(
      createEvent(
        eventMinute,
        `${eventMinute}' Falta de ${teamName} para matar a transicao e reorganizar a linha.`,
        side,
        'foul',
      ),
    )
  }

  for (let index = 0; index < foulCount; index += 1) {
    if (Math.random() < profile.yellowRate) yellowCards += 1
    if (Math.random() < profile.redRate) redCards += 1
  }

  if (yellowCards > 0) {
    events.push(
      createEvent(
        eventMinute,
        `${eventMinute}' Cartao amarelo para ${teamName} apos entrada mais dura pelo setor central.`,
        side,
        'card',
      ),
    )
  }

  if (redCards > 0) {
    events.push(
      createEvent(
        eventMinute,
        `${eventMinute}' Expulsao! ${teamName} perde um jogador e precisa se recompor rapidamente.`,
        side,
        'card',
      ),
    )
  }

  return {
    fouls: foulCount,
    yellowCards,
    redCards,
    events,
  }
}

function determinePlayerOfTheMatch(
  liveMatch: LiveMatchState,
  squad: Player[],
  clubId: ClubTemplate['id'],
) {
  const attackers = squad.filter((player) => ['ST', 'RW', 'LW', 'AM', 'CM'].includes(player.position))
  const defenders = squad.filter((player) =>
    ['GK', 'RB', 'LB', 'CB', 'DM', 'RWB', 'LWB'].includes(player.position),
  )
  const clubIsWinning = liveMatch.homeClubId === clubId ? liveMatch.homeScore > liveMatch.awayScore : liveMatch.awayScore > liveMatch.homeScore

  if (clubIsWinning && attackers.length) {
    return maybePlayerName(attackers) ?? squad[0]?.name ?? liveMatch.playerOfTheMatch
  }

  if (!clubIsWinning && defenders.length) {
    return maybePlayerName(defenders) ?? squad[0]?.name ?? liveMatch.playerOfTheMatch
  }

  return maybePlayerName(squad) ?? liveMatch.playerOfTheMatch
}

export function createLiveMatch(
  fixture: Fixture,
  club: ClubTemplate,
  opponent: OpponentProfile,
  squad: Player[],
) {
  const attendance = Math.round(32_000 + Math.random() * 26_000)
  return {
    fixtureId: fixture.id,
    round: fixture.round,
    minute: 0,
    isRunning: true,
    isComplete: false,
    homeClubId: fixture.homeClubId,
    awayClubId: fixture.awayClubId,
    homeName: fixture.homeClubId === club.id ? club.name : opponent.name,
    awayName: fixture.awayClubId === club.id ? club.name : opponent.name,
    homeScore: 0,
    awayScore: 0,
    possessionHome: 50,
    shotsHome: 0,
    shotsAway: 0,
    shotsOnTargetHome: 0,
    shotsOnTargetAway: 0,
    xgHome: 0,
    xgAway: 0,
    foulsHome: 0,
    foulsAway: 0,
    cornersHome: 0,
    cornersAway: 0,
    yellowCardsHome: 0,
    yellowCardsAway: 0,
    redCardsHome: 0,
    redCardsAway: 0,
    events: [
      createEvent(0, 'Apito inicial. As linhas entram montadas e o jogo comeca em ritmo competitivo.', 'neutral', 'kickoff'),
    ],
    playerOfTheMatch: squad[0]?.name ?? null,
    adjustment: 'normal',
    intensity: 64,
    narrative: `${club.name} inicia a partida tentando controlar o setor central e proteger bem a bola.`,
    attendance,
  } satisfies LiveMatchState
}

export function progressLiveMatch(
  liveMatch: LiveMatchState,
  club: ClubTemplate,
  opponent: OpponentProfile,
  squad: Player[],
  tactics: TacticSetup,
) {
  if (liveMatch.isComplete || !liveMatch.isRunning) {
    return liveMatch
  }

  const step = Math.max(4, Math.min(7, Math.round(Math.random() * 5 + 2)))
  const nextMinute = clamp(liveMatch.minute + step, 1, 90)
  const userIsHome = liveMatch.homeClubId === club.id
  const userMetrics = calculateUserTeamMetrics(squad, tactics, club)
  const foeMetrics = createAiProfile(opponent)
  const homeMetrics = userIsHome ? userMetrics : foeMetrics
  const awayMetrics = userIsHome ? foeMetrics : userMetrics
  const homeAdjustment = userIsHome ? liveMatch.adjustment : 'normal'
  const awayAdjustment = userIsHome ? 'normal' : liveMatch.adjustment
  const homeProfile = deriveTickProfile(homeMetrics, awayMetrics, 2.2, homeAdjustment)
  const awayProfile = deriveTickProfile(awayMetrics, homeMetrics, 0, awayAdjustment)
  const homeAttackers = userIsHome ? squad : []
  const awayAttackers = userIsHome ? [] : squad
  const possessionHome = clamp(
    Math.round(
      liveMatch.possessionHome * 0.55 +
        homeProfile.targetPossession * 0.45 +
        (Math.random() * 6 - 3),
    ),
    38,
    62,
  )
  const homeShots = simulateShotsForSide('home', nextMinute, step, liveMatch.homeName, homeProfile, homeAttackers)
  const awayShots = simulateShotsForSide('away', nextMinute, step, liveMatch.awayName, awayProfile, awayAttackers)
  const homeDiscipline = simulateDiscipline('home', nextMinute, step, liveMatch.homeName, homeProfile)
  const awayDiscipline = simulateDiscipline('away', nextMinute, step, liveMatch.awayName, awayProfile)
  const events = [...liveMatch.events, ...homeShots.events, ...awayShots.events, ...homeDiscipline.events, ...awayDiscipline.events]

  if (Math.random() < 0.028 * (step / 5)) {
    const injured = maybePlayerName(squad)
    if (injured) {
      events.push(
        createEvent(
          nextMinute,
          `${nextMinute}' ${injured} cai sentindo a posterior da coxa e o banco ja se movimenta.`,
          userIsHome ? 'home' : 'away',
          'injury',
        ),
      )
    }
  }

  if (events.length === liveMatch.events.length && Math.random() < 0.55) {
    events.push(
      createEvent(
        nextMinute,
        commentaryForState(nextMinute, liveMatch.homeName, liveMatch.awayName, liveMatch.adjustment),
        'neutral',
        'comment',
      ),
    )
  }

  if (nextMinute >= 45 && liveMatch.minute < 45) {
    events.push(
      createEvent(45, 'Intervalo. Ajustes finos no posicionamento e conversa sobre controle emocional.', 'neutral', 'half'),
    )
  }

  const isComplete = nextMinute >= 90
  if (isComplete) {
    events.push(createEvent(90, 'Fim de jogo. O relogio zera e a partida termina com recorte tatico claro.', 'neutral', 'fulltime'))
  }

  const narrative =
    homeShots.xg + awayShots.xg > 0.75
      ? 'A partida produz chances reais e exige leitura fina das duas linhas.'
      : 'O confronto segue controlado, com poucos espacos e muita disciplina posicional.'

  const nextState = {
    ...liveMatch,
    minute: nextMinute,
    homeScore: liveMatch.homeScore + homeShots.goals,
    awayScore: liveMatch.awayScore + awayShots.goals,
    possessionHome,
    shotsHome: liveMatch.shotsHome + homeShots.shots,
    shotsAway: liveMatch.shotsAway + awayShots.shots,
    shotsOnTargetHome: liveMatch.shotsOnTargetHome + homeShots.shotsOnTarget,
    shotsOnTargetAway: liveMatch.shotsOnTargetAway + awayShots.shotsOnTarget,
    xgHome: Number((liveMatch.xgHome + homeShots.xg).toFixed(2)),
    xgAway: Number((liveMatch.xgAway + awayShots.xg).toFixed(2)),
    foulsHome: liveMatch.foulsHome + homeDiscipline.fouls,
    foulsAway: liveMatch.foulsAway + awayDiscipline.fouls,
    cornersHome: liveMatch.cornersHome + homeShots.corners,
    cornersAway: liveMatch.cornersAway + awayShots.corners,
    yellowCardsHome: liveMatch.yellowCardsHome + homeDiscipline.yellowCards,
    yellowCardsAway: liveMatch.yellowCardsAway + awayDiscipline.yellowCards,
    redCardsHome: liveMatch.redCardsHome + homeDiscipline.redCards,
    redCardsAway: liveMatch.redCardsAway + awayDiscipline.redCards,
    events: events.sort((a, b) => a.minute - b.minute),
    isComplete,
    isRunning: !isComplete,
    intensity: clamp(
      52 +
        Math.round((homeShots.shots + awayShots.shots + homeDiscipline.fouls + awayDiscipline.fouls) * 3.4) +
        (liveMatch.adjustment === 'attack' ? 8 : liveMatch.adjustment === 'hold' ? -4 : 0),
      35,
      100,
    ),
    narrative,
  } satisfies LiveMatchState

  return {
    ...nextState,
    playerOfTheMatch: determinePlayerOfTheMatch(nextState, squad, club.id),
  }
}

export function liveMatchToResult(liveMatch: LiveMatchState): FixtureResult {
  return {
    homeScore: liveMatch.homeScore,
    awayScore: liveMatch.awayScore,
    possessionHome: liveMatch.possessionHome,
    shotsHome: liveMatch.shotsHome,
    shotsAway: liveMatch.shotsAway,
    shotsOnTargetHome: liveMatch.shotsOnTargetHome,
    shotsOnTargetAway: liveMatch.shotsOnTargetAway,
    xgHome: Number(liveMatch.xgHome.toFixed(2)),
    xgAway: Number(liveMatch.xgAway.toFixed(2)),
    foulsHome: liveMatch.foulsHome,
    foulsAway: liveMatch.foulsAway,
    cornersHome: liveMatch.cornersHome,
    cornersAway: liveMatch.cornersAway,
    yellowCardsHome: liveMatch.yellowCardsHome,
    yellowCardsAway: liveMatch.yellowCardsAway,
    redCardsHome: liveMatch.redCardsHome,
    redCardsAway: liveMatch.redCardsAway,
    playerOfTheMatch: liveMatch.playerOfTheMatch ?? 'Destaque coletivo',
    report: liveMatch.narrative,
    attendance: liveMatch.attendance,
  }
}

function expectedGoals(home: OpponentProfile, away: OpponentProfile, homeBonus = 0.28) {
  const homeLambda = clamp(1.05 + (home.strength - away.strength) * 0.028 + homeBonus, 0.45, 2.85)
  const awayLambda = clamp(0.95 + (away.strength - home.strength) * 0.024, 0.35, 2.45)
  return { homeLambda, awayLambda }
}

function samplePoisson(lambda: number) {
  const limit = Math.exp(-lambda)
  let product = 1
  let count = 0

  while (product > limit && count < 8) {
    count += 1
    product *= Math.random()
  }

  return Math.max(0, count - 1)
}

export function simulateFixtureFromProfiles(home: OpponentProfile, away: OpponentProfile) {
  const { homeLambda, awayLambda } = expectedGoals(home, away)
  const homeScore = clamp(samplePoisson(homeLambda), 0, 5)
  const awayScore = clamp(samplePoisson(awayLambda), 0, 5)
  const possessionHome = clamp(
    Math.round(50 + (home.strength - away.strength) * 0.22 + Math.random() * 6 - 3),
    39,
    61,
  )
  const shotsHome = clamp(Math.round(homeLambda * 5.4 + 5 + Math.random() * 3), Math.max(4, homeScore + 4), 19)
  const shotsAway = clamp(Math.round(awayLambda * 5.1 + 4 + Math.random() * 3), Math.max(4, awayScore + 4), 17)
  const shotsOnTargetHome = clamp(Math.round(shotsHome * (0.32 + Math.random() * 0.08)), homeScore, shotsHome)
  const shotsOnTargetAway = clamp(Math.round(shotsAway * (0.31 + Math.random() * 0.08)), awayScore, shotsAway)

  return {
    homeScore,
    awayScore,
    possessionHome,
    shotsHome,
    shotsAway,
    shotsOnTargetHome,
    shotsOnTargetAway,
    xgHome: Number((homeLambda + Math.random() * 0.28 - 0.12).toFixed(2)),
    xgAway: Number((awayLambda + Math.random() * 0.24 - 0.1).toFixed(2)),
    foulsHome: Math.round(9 + Math.random() * 7),
    foulsAway: Math.round(9 + Math.random() * 7),
    cornersHome: Math.round(3 + Math.random() * 4),
    cornersAway: Math.round(3 + Math.random() * 4),
    yellowCardsHome: Math.round(Math.random() * 3),
    yellowCardsAway: Math.round(Math.random() * 3),
    redCardsHome: Math.random() < 0.08 ? 1 : 0,
    redCardsAway: Math.random() < 0.08 ? 1 : 0,
    playerOfTheMatch: `${homeScore >= awayScore ? home.shortName : away.shortName} destaque`,
    report:
      homeScore === awayScore
        ? 'Empate controlado, com volume moderado e poucas brechas realmente limpas.'
        : homeScore > awayScore
          ? `${home.name} construiu melhor as chances e aproveitou o mando com maturidade.`
          : `${away.name} foi mais eficiente nas oportunidades e castigou o espaco cedido.`,
    attendance: Math.round(21_000 + Math.random() * 34_000),
  } satisfies FixtureResult
}
