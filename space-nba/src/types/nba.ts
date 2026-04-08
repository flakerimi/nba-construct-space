export type GameStatus = 'scheduled' | 'live' | 'final'

export interface TeamSummary {
  id: string
  slug: string
  code: string
  city: string
  name: string
  fullName: string
  conference?: string
  division?: string
  wins?: number
  losses?: number
  rank?: number
  favorite?: boolean
}

export interface PlayerSummary {
  id: string
  slug: string
  firstName: string
  lastName: string
  fullName: string
  jersey?: string
  position?: string
  teamId?: string
  teamCode?: string
  favorite?: boolean
}

export interface GameTeamState {
  team: TeamSummary
  score: number
  record?: string
  leaders?: string[]
}

export interface GameSummary {
  id: string
  provider: string
  status: GameStatus
  title: string
  startTime: string
  clock?: string
  period?: number
  isLive: boolean
  isFinal: boolean
  home: GameTeamState
  away: GameTeamState
  nationalBroadcasts: string[]
  arena?: string
  city?: string
  favoriteRank: number
}

export interface StandingsEntry {
  team: TeamSummary
  wins: number
  losses: number
  pct: number
  gamesBack?: number
  conference: string
  rank: number
  streak?: string
}

export interface TeamProfile {
  team: TeamSummary
  venue?: string
  championships?: number
  coach?: string
  founded?: number
  summary?: string
}

export interface PlayerProfile {
  player: PlayerSummary
  height?: string
  weight?: string
  age?: number
  experience?: number
  college?: string
  country?: string
  summary?: string
}

export interface BoxScoreLine {
  playerId: string
  playerName: string
  teamId: string
  minutes?: string
  points: number
  rebounds: number
  assists: number
  steals?: number
  blocks?: number
}

export interface BoxScoreSummary {
  gameId: string
  updatedAt: string
  topPerformers: BoxScoreLine[]
}

export interface PlayByPlayEvent {
  id: string
  gameId: string
  time: string
  period: number
  teamId?: string
  summary: string
  score?: string
}

export interface ScheduleQuery {
  date?: string
  teamIds?: string[]
  limit?: number
}

export interface HomeDashboardData {
  generatedAt: string
  liveGames: GameSummary[]
  upcomingGames: GameSummary[]
  favoriteGames: GameSummary[]
  standings: StandingsEntry[]
}

export interface UserPreferences {
  favoriteTeamIds: string[]
  favoritePlayerIds: string[]
  favoriteTeamCodes: string[]
  themeDensity: 'comfortable' | 'compact'
}

export interface NbaProvider {
  id: string
  label: string
  getTodayGames(query?: ScheduleQuery): Promise<GameSummary[]>
  getStandings(): Promise<StandingsEntry[]>
  getTeamProfile(teamId: string): Promise<TeamProfile | null>
  getPlayerProfile(playerId: string): Promise<PlayerProfile | null>
  getBoxScore(gameId: string): Promise<BoxScoreSummary | null>
  getPlayByPlay(gameId: string): Promise<PlayByPlayEvent[]>
}
