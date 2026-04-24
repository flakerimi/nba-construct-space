import type {
  BoxScoreSummary,
  GameSummary,
  HomeDashboardData,
  NbaProvider,
  PlayerProfile,
  PlayByPlayEvent,
  ScheduleQuery,
  StandingsEntry,
  TeamProfile,
} from '../../types/nba'
import { CACHE_TTL, nbaCache } from './cache'
import { readPreferences } from './preferences'
import { createCdnNbaProvider } from './providers/cdnnba'

let activeProvider: NbaProvider = createCdnNbaProvider()

export function getNbaProvider(): NbaProvider {
  return activeProvider
}

export async function getHomeDashboard(): Promise<HomeDashboardData> {
  const prefs = readPreferences()
  const cacheKey = `dashboard:${(prefs as any).favoriteTeams?.join(',') ?? 'none'}`
  const cached = nbaCache.get<HomeDashboardData>(cacheKey)
  if (cached) return cached

  const provider = getNbaProvider()
  const [games, standings] = await Promise.all([
    provider.getTodayGames(),
    provider.getStandings(),
  ])

  const hasFavorites = (prefs as any).favoriteTeams?.length > 0
  const rankedGames = games.map((game) => ({
    ...game,
    favoriteRank: hasFavorites
      ? (prefs as any).favoriteTeams.indexOf(game.home.team.id) >= 0 ||
        (prefs as any).favoriteTeams.indexOf(game.away.team.id) >= 0
        ? 1
        : 0
      : 0,
  }))

  const payload: HomeDashboardData = {
    generatedAt: new Date().toISOString(),
    liveGames: rankedGames.filter((game) => game.isLive),
    upcomingGames: rankedGames.filter((game) => game.status === 'scheduled').slice(0, 6),
    favoriteGames: hasFavorites
      ? rankedGames.filter((game) => game.favoriteRank > 0).slice(0, 4)
      : rankedGames.slice(0, 4),
    standings: standings.slice(0, 10),
  }

  const ttl = payload.liveGames.length > 0 ? CACHE_TTL.liveGames : CACHE_TTL.schedule
  nbaCache.set(cacheKey, payload, ttl)
  return payload
}

export async function getStandings(): Promise<StandingsEntry[]> {
  const cacheKey = 'standings'
  const cached = nbaCache.get<StandingsEntry[]>(cacheKey)
  if (cached) return cached

  const standings = await getNbaProvider().getStandings()
  nbaCache.set(cacheKey, standings, CACHE_TTL.standings)
  return standings
}

export async function getTeamProfile(teamId: string): Promise<TeamProfile | null> {
  const cacheKey = `team:${teamId}`
  const cached = nbaCache.get<TeamProfile | null>(cacheKey)
  if (cached) return cached

  const profile = await getNbaProvider().getTeamProfile(teamId)
  nbaCache.set(cacheKey, profile, CACHE_TTL.profiles)
  return profile
}

export async function getPlayerProfile(playerId: string): Promise<PlayerProfile | null> {
  const cacheKey = `player:${playerId}`
  const cached = nbaCache.get<PlayerProfile | null>(cacheKey)
  if (cached) return cached

  const profile = await getNbaProvider().getPlayerProfile(playerId)
  nbaCache.set(cacheKey, profile, CACHE_TTL.profiles)
  return profile
}

export function getTodayGames(query?: ScheduleQuery): Promise<GameSummary[]> {
  return getNbaProvider().getTodayGames(query)
}

export function getBoxScore(gameId: string): Promise<BoxScoreSummary | null> {
  return getNbaProvider().getBoxScore(gameId)
}

export function getPlayByPlay(gameId: string): Promise<PlayByPlayEvent[]> {
  return getNbaProvider().getPlayByPlay(gameId)
}
