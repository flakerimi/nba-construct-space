import type {
  BoxScoreSummary,
  GameStatus,
  GameSummary,
  NbaProvider,
  PlayerProfile,
  PlayByPlayEvent,
  ScheduleQuery,
  StandingsEntry,
  TeamProfile,
} from '../../../types/nba'
import { readBallDontLieApiKey } from '../preferences'

const BASE_URL = 'https://api.balldontlie.io/v1'
const ENV_API_KEY = (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_BALLDONTLIE_API_KEY

interface BallDontLieTeam {
  id: number
  abbreviation: string
  city: string
  conference: string
  division: string
  full_name: string
  name: string
}

interface BallDontLieGame {
  id: number
  date: string
  status: string
  period: number
  time: string
  postseason: boolean
  home_team_score: number
  visitor_team_score: number
  home_team: BallDontLieTeam
  visitor_team: BallDontLieTeam
}

interface BallDontLiePlayer {
  id: number
  first_name: string
  last_name: string
  position: string
  jersey_number: string | null
  height: string | null
  weight: string | null
  college: string | null
  country: string | null
  draft_year: number | null
  team: BallDontLieTeam | null
}

interface BallDontLieMeta {
  next_cursor: number | null
}

interface BallDontLieResponse<T> {
  data: T[] | T
  meta?: BallDontLieMeta
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function getApiKey() {
  return ENV_API_KEY || readBallDontLieApiKey()
}

async function request<T>(path: string): Promise<T> {
  const headers: HeadersInit = {}
  const apiKey = getApiKey()
  if (apiKey) headers.Authorization = apiKey

  const response = await fetch(`${BASE_URL}${path}`, { headers })
  if (!response.ok) {
    throw new Error(`NBA provider request failed: ${response.status}`)
  }

  return response.json() as Promise<T>
}

function normalizeTeam(team: BallDontLieTeam) {
  return {
    id: String(team.id),
    slug: slugify(team.full_name),
    code: team.abbreviation,
    city: team.city,
    name: team.name,
    fullName: team.full_name,
    conference: team.conference,
    division: team.division,
  }
}

function inferGameStatus(status: string): GameStatus {
  const normalized = status.toLowerCase()
  if (normalized.includes('final')) return 'final'
  if (normalized.includes('q') || normalized.includes('halftime') || normalized.includes('ot')) return 'live'
  return 'scheduled'
}

function normalizeGame(game: BallDontLieGame): GameSummary {
  const status = inferGameStatus(game.status)
  const home = normalizeTeam(game.home_team)
  const away = normalizeTeam(game.visitor_team)

  return {
    id: String(game.id),
    provider: 'balldontlie',
    status,
    title: `${away.code} @ ${home.code}`,
    startTime: game.date,
    clock: game.time || undefined,
    period: game.period || undefined,
    isLive: status === 'live',
    isFinal: status === 'final',
    home: {
      team: home,
      score: game.home_team_score,
    },
    away: {
      team: away,
      score: game.visitor_team_score,
    },
    nationalBroadcasts: [],
    favoriteRank: 0,
  }
}

async function getTodayGames(query?: ScheduleQuery) {
  const today = query?.date ?? new Date().toISOString().slice(0, 10)
  const response = await request<BallDontLieResponse<BallDontLieGame>>(`/games?dates[]=${today}`)
  const games = Array.isArray(response.data) ? response.data : [response.data]
  const normalized = games.map(normalizeGame)

  if (query?.teamIds?.length) {
    const teamIds = new Set(query.teamIds)
    return normalized.filter((game) => teamIds.has(game.home.team.id) || teamIds.has(game.away.team.id))
  }

  return query?.limit ? normalized.slice(0, query.limit) : normalized
}

async function getStandings(): Promise<StandingsEntry[]> {
  const response = await request<BallDontLieResponse<BallDontLieTeam>>('/teams')
  const teams = Array.isArray(response.data) ? response.data : [response.data]

  return teams.slice(0, 15).map((team, index) => ({
    team: normalizeTeam(team),
    wins: 0,
    losses: 0,
    pct: 0,
    conference: team.conference,
    rank: index + 1,
    streak: 'N/A',
  }))
}

async function getTeamProfile(teamId: string): Promise<TeamProfile | null> {
  const response = await request<BallDontLieResponse<BallDontLieTeam>>(`/teams/${teamId}`)
  const team = Array.isArray(response.data) ? response.data[0] : response.data
  if (!team) return null

  return {
    team: normalizeTeam(team),
    summary: `${team.full_name} compete in the ${team.conference} conference and ${team.division} division.`,
  }
}

async function getPlayerProfile(playerId: string): Promise<PlayerProfile | null> {
  const response = await request<BallDontLieResponse<BallDontLiePlayer>>(`/players/${playerId}`)
  const player = Array.isArray(response.data) ? response.data[0] : response.data
  if (!player) return null

  return {
    player: {
      id: String(player.id),
      slug: slugify(`${player.first_name} ${player.last_name}`),
      firstName: player.first_name,
      lastName: player.last_name,
      fullName: `${player.first_name} ${player.last_name}`,
      jersey: player.jersey_number ?? undefined,
      position: player.position || undefined,
      teamId: player.team ? String(player.team.id) : undefined,
      teamCode: player.team?.abbreviation,
    },
    height: player.height ?? undefined,
    weight: player.weight ?? undefined,
    college: player.college ?? undefined,
    country: player.country ?? undefined,
    experience: player.draft_year ? Math.max(new Date().getFullYear() - player.draft_year, 0) : undefined,
    summary: `${player.first_name} ${player.last_name}${player.team ? ` plays for the ${player.team.full_name}` : ''}.`,
  }
}

async function getBoxScore(gameId: string): Promise<BoxScoreSummary | null> {
  return {
    gameId,
    updatedAt: new Date().toISOString(),
    topPerformers: [],
  }
}

async function getPlayByPlay(_gameId: string): Promise<PlayByPlayEvent[]> {
  return []
}

export function createBallDontLieProvider(): NbaProvider {
  return {
    id: 'balldontlie',
    label: 'Ball Don’t Lie',
    getTodayGames,
    getStandings,
    getTeamProfile,
    getPlayerProfile,
    getBoxScore,
    getPlayByPlay,
  }
}
