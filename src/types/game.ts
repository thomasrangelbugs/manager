export type GameStatus = 'empty' | 'active' | 'finished'

export type ClubId =
  | 'flamengo'
  | 'corinthians'
  | 'palmeiras'
  | 'sao-paulo'
  | 'santos'
  | 'gremio'
  | 'internacional'
  | 'atletico-mg'
  | 'cruzeiro'
  | 'fluminense'
  | 'vasco'
  | 'botafogo'
  | 'bahia'
  | 'athletico-pr'

export type Position =
  | 'GK'
  | 'RB'
  | 'CB'
  | 'LB'
  | 'DM'
  | 'CM'
  | 'AM'
  | 'RW'
  | 'LW'
  | 'ST'
  | 'RM'
  | 'LM'
  | 'RWB'
  | 'LWB'

export type FormationKey = '4-3-3' | '4-4-2' | '4-2-3-1' | '3-5-2'
export type Mentality = 'defensiva' | 'equilibrada' | 'ofensiva'
export type PlayStyle =
  | 'posse de bola'
  | 'contra-ataque'
  | 'pressao alta'
  | 'jogo pelas laterais'

export type PlayerRoleTag = 'titular' | 'reserva' | 'promessa'
export type PlayerStatus = PlayerRoleTag | 'lesionado' | 'suspenso'
export type MatchEventType =
  | 'goal'
  | 'chance'
  | 'card'
  | 'foul'
  | 'corner'
  | 'injury'
  | 'comment'
  | 'kickoff'
  | 'half'
  | 'fulltime'
  | 'substitution'
export type NewsType = 'match' | 'transfer' | 'injury' | 'board' | 'form' | 'achievement'
export type ToastTone = 'success' | 'error' | 'info' | 'warning'
export type AnimationIntensity = 'cinematic' | 'reduced'
export type TransferType = 'in' | 'out'
export type InMatchAdjustment = 'normal' | 'attack' | 'hold'

export interface ClubTemplate {
  id: ClubId
  name: string
  shortName: string
  colors: [string, string, string]
  budget: number
  reputation: number
  stadium: string
  supporters: string
  objectives: string[]
  founded: number
  tagline: string
  rivals: string[]
  expectation: string
  defaultStyle: PlayStyle
  strengthBias: number
}

export interface OpponentProfile {
  clubId: ClubId
  name: string
  shortName: string
  colors: [string, string, string]
  stadium: string
  reputation: number
  strength: number
  defaultStyle: PlayStyle
}

export interface Player {
  id: string
  clubId: ClubId
  name: string
  age: number
  position: Position
  secondaryPosition: Position | null
  overall: number
  potential: number
  pace: number
  passing: number
  finishing: number
  defending: number
  physical: number
  stamina: number
  morale: number
  form: number
  fatigue: number
  marketValue: number
  salary: number
  image: string
  roleTag: PlayerRoleTag
  status: PlayerStatus
  nationality: string
  dominantFoot: 'destro' | 'canhoto'
  goals: number
  assists: number
  appearances: number
  cleanSheets: number
  yellowCards: number
  redCards: number
  history: string
  recentDelta: number
  injuryUntilRound: number | null
  suspensionUntilRound: number | null
}

export interface FormationSlot {
  id: string
  label: string
  position: Position
  x: number
  y: number
}

export interface FormationDefinition {
  key: FormationKey
  name: string
  slots: FormationSlot[]
}

export interface TacticSetup {
  formation: FormationKey
  mentality: Mentality
  style: PlayStyle
  starters: Record<string, string | null>
  bench: Array<string | null>
  setPieces: {
    captainId: string | null
    freeKickId: string | null
    cornerId: string | null
    penaltyId: string | null
  }
}

export interface FixtureResult {
  homeScore: number
  awayScore: number
  possessionHome: number
  shotsHome: number
  shotsAway: number
  shotsOnTargetHome: number
  shotsOnTargetAway: number
  xgHome: number
  xgAway: number
  foulsHome: number
  foulsAway: number
  cornersHome: number
  cornersAway: number
  yellowCardsHome: number
  yellowCardsAway: number
  redCardsHome: number
  redCardsAway: number
  playerOfTheMatch: string
  report: string
  attendance: number
}

export interface Fixture {
  id: string
  round: number
  matchdayLabel: string
  homeClubId: ClubId
  awayClubId: ClubId
  played: boolean
  result: FixtureResult | null
}

export interface StandingsEntry {
  clubId: ClubId
  clubName: string
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
  form: Array<'W' | 'D' | 'L'>
}

export interface MatchEvent {
  minute: number
  type: MatchEventType
  side: 'home' | 'away' | 'neutral'
  text: string
  playerId?: string
  playerName?: string
}

export interface LiveMatchState {
  fixtureId: string
  round: number
  minute: number
  isRunning: boolean
  isComplete: boolean
  homeClubId: ClubId
  awayClubId: ClubId
  homeName: string
  awayName: string
  homeScore: number
  awayScore: number
  possessionHome: number
  shotsHome: number
  shotsAway: number
  shotsOnTargetHome: number
  shotsOnTargetAway: number
  xgHome: number
  xgAway: number
  foulsHome: number
  foulsAway: number
  cornersHome: number
  cornersAway: number
  yellowCardsHome: number
  yellowCardsAway: number
  redCardsHome: number
  redCardsAway: number
  events: MatchEvent[]
  playerOfTheMatch: string | null
  adjustment: InMatchAdjustment
  intensity: number
  narrative: string
  attendance: number
}

export interface NewsItem {
  id: string
  createdAt: string
  type: NewsType
  title: string
  body: string
}

export interface TransferMarketEntry {
  id: string
  name: string
  age: number
  clubName: string
  position: Position
  secondaryPosition: Position | null
  overall: number
  potential: number
  marketValue: number
  askingPrice: number
  salary: number
  nationality: string
  image: string
  freeAgent: boolean
}

export interface TransferRecord {
  id: string
  type: TransferType
  playerName: string
  fee: number
  clubName: string
  dateLabel: string
}

export interface TransferOffer {
  id: string
  playerId: string
  playerName: string
  buyingClub: string
  amount: number
  expiresAtRound: number
}

export interface FinanceState {
  budget: number
  seasonRevenue: number
  seasonExpenses: number
  payroll: number
  sponsorIncome: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  unlocked: boolean
  unlockedAt: string | null
}

export interface GalleryItem {
  id: string
  title: string
  subtitle: string
  image: string
  fallbackLabel: string
  clubId?: ClubId
}

export interface AppSettings {
  soundEnabled: boolean
  ambientEnabled: boolean
  soundVolume: number
  animationIntensity: AnimationIntensity
}

export interface SaveMeta {
  version: number
  createdAt: string | null
  lastSavedAt: string | null
}

export interface SeasonSummary {
  currentRound: number
  totalRounds: number
  recentResults: string[]
}

export interface ToastMessage {
  id: string
  title: string
  description: string
  tone: ToastTone
}

export interface PersistedGameData {
  status: GameStatus
  coachName: string
  club: ClubTemplate | null
  opponents: OpponentProfile[]
  squad: Player[]
  tactics: TacticSetup | null
  fixtures: Fixture[]
  standings: StandingsEntry[]
  liveMatch: LiveMatchState | null
  news: NewsItem[]
  transferMarket: TransferMarketEntry[]
  transferHistory: TransferRecord[]
  transferOffers: TransferOffer[]
  finances: FinanceState | null
  achievements: Achievement[]
  gallery: GalleryItem[]
  summary: SeasonSummary | null
  matchHistory: FixtureResult[]
  settings: AppSettings
  saveMeta: SaveMeta
}
