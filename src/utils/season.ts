import type { ClubId, Fixture, FixtureResult, OpponentProfile, StandingsEntry } from '../types/game'
import { CLUBS } from '../data/clubs'

function rotateTeams<T>(teams: T[]) {
  const [fixed, ...rest] = teams
  rest.unshift(rest.pop() as T)
  return [fixed, ...rest]
}

export function createSeasonSchedule() {
  const clubs = CLUBS.map((club) => club.id)
  const hasBye = clubs.length % 2 !== 0
  const rotation = hasBye ? [...clubs, null] : [...clubs]
  const rounds: Fixture[] = []
  const totalRounds = rotation.length - 1

  let current = [...rotation]

  for (let round = 0; round < totalRounds; round += 1) {
    for (let index = 0; index < current.length / 2; index += 1) {
      const home = current[index]
      const away = current[current.length - 1 - index]
      if (!home || !away) continue

      rounds.push({
        id: `round-${round + 1}-${home}-${away}`,
        round: round + 1,
        matchdayLabel: `${round + 1}a rodada`,
        homeClubId: round % 2 === 0 ? home : away,
        awayClubId: round % 2 === 0 ? away : home,
        played: false,
        result: null,
      })
    }
    current = rotateTeams(current)
  }

  const reverseLeg = rounds.map((fixture) => ({
    ...fixture,
    id: `round-${fixture.round + totalRounds}-${fixture.awayClubId}-${fixture.homeClubId}`,
    round: fixture.round + totalRounds,
    matchdayLabel: `${fixture.round + totalRounds}a rodada`,
    homeClubId: fixture.awayClubId,
    awayClubId: fixture.homeClubId,
    played: false,
    result: null,
  }))

  return [...rounds, ...reverseLeg]
}

export function computeStandings(fixtures: Fixture[], opponents: OpponentProfile[]) {
  const table = new Map<ClubId, StandingsEntry>()

  opponents.forEach((club) => {
    table.set(club.clubId, {
      clubId: club.clubId,
      clubName: club.name,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [],
    })
  })

  fixtures
    .filter((fixture) => fixture.played && fixture.result)
    .forEach((fixture) => {
      const result = fixture.result as FixtureResult
      const home = table.get(fixture.homeClubId)
      const away = table.get(fixture.awayClubId)
      if (!home || !away) return

      home.played += 1
      away.played += 1
      home.goalsFor += result.homeScore
      home.goalsAgainst += result.awayScore
      away.goalsFor += result.awayScore
      away.goalsAgainst += result.homeScore

      if (result.homeScore > result.awayScore) {
        home.wins += 1
        home.points += 3
        away.losses += 1
        home.form.unshift('W')
        away.form.unshift('L')
      } else if (result.homeScore < result.awayScore) {
        away.wins += 1
        away.points += 3
        home.losses += 1
        home.form.unshift('L')
        away.form.unshift('W')
      } else {
        home.draws += 1
        away.draws += 1
        home.points += 1
        away.points += 1
        home.form.unshift('D')
        away.form.unshift('D')
      }
    })

  return [...table.values()]
    .map((entry) => ({
      ...entry,
      goalDifference: entry.goalsFor - entry.goalsAgainst,
      form: entry.form.slice(0, 5),
    }))
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
      return a.clubName.localeCompare(b.clubName)
    })
}

export function getFixturesForRound(fixtures: Fixture[], round: number) {
  return fixtures.filter((fixture) => fixture.round === round)
}

export function getNextUserFixture(fixtures: Fixture[], clubId: ClubId, currentRound: number) {
  return fixtures.find(
    (fixture) =>
      !fixture.played &&
      fixture.round >= currentRound &&
      (fixture.homeClubId === clubId || fixture.awayClubId === clubId),
  )
}

export function getRecentResults(fixtures: Fixture[], clubId: ClubId) {
  return fixtures
    .filter(
      (fixture) =>
        fixture.played &&
        fixture.result &&
        (fixture.homeClubId === clubId || fixture.awayClubId === clubId),
    )
    .slice(-5)
    .map((fixture) => {
      const result = fixture.result as FixtureResult
      const win =
        (fixture.homeClubId === clubId && result.homeScore > result.awayScore) ||
        (fixture.awayClubId === clubId && result.awayScore > result.homeScore)
      const draw = result.homeScore === result.awayScore
      return draw ? 'E' : win ? 'V' : 'D'
    })
}
