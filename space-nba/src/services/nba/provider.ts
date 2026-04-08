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
  UserPreferences,
} from '../../types/nba'
import { CACHE_TTL, nbaCache } from './cache'
import { readPreferences } from './preferences'

const activeProvider: NbaProvider = {
  id: 'mock-nba',
  label: 'Mock NBA Provider',
  async getTodayGames(_query?: ScheduleQuery): Promise<GameSummary[]> {
    const now = new Date()
    const iso = (offsetHours: number) => new Date(now.getTime() + offsetHours * 60 * 60 * 1000).toISOString()

    return [
      {
        id: 'game-live-knicks-celtics',
        provider: 'mock-nba',
        status: 'live',
        title: 'Knicks at Celtics',
        startTime: iso(-1),
        clock: '02:14',
        period: 4,
        isLive: true,
        isFinal: false,
        away: {
          team: {
            id: 'nyk',
            slug: 'new-york-knicks',
            code: 'NYK',
            city: 'New York',
            name: 'Knicks',
            fullName: 'New York Knicks',
            conference: 'East',
            division: 'Atlantic',
          },
          score: 108,
          record: '47-32',
          leaders: ['Brunson 31 PTS', 'Hart 11 REB'],
        },
        home: {
          team: {
            id: 'bos',
            slug: 'boston-celtics',
            code: 'BOS',
            city: 'Boston',
            name: 'Celtics',
            fullName: 'Boston Celtics',
            conference: 'East',
            division: 'Atlantic',
          },
          score: 111,
          record: '60-19',
          leaders: ['Tatum 29 PTS', 'Holiday 8 AST'],
        },
        nationalBroadcasts: ['ESPN'],
        arena: 'TD Garden',
        city: 'Boston',
        favoriteRank: 0,
      },
      {
        id: 'game-scheduled-lakers-warriors',
        provider: 'mock-nba',
        status: 'scheduled',
        title: 'Lakers at Warriors',
        startTime: iso(2),
        isLive: false,
        isFinal: false,
        away: {
          team: {
            id: 'lal',
            slug: 'los-angeles-lakers',
            code: 'LAL',
            city: 'Los Angeles',
            name: 'Lakers',
            fullName: 'Los Angeles Lakers',
            conference: 'West',
            division: 'Pacific',
          },
          score: 0,
          record: '45-34',
          leaders: ['James 25.4 PPG'],
        },
        home: {
          team: {
            id: 'gsw',
            slug: 'golden-state-warriors',
            code: 'GSW',
            city: 'Golden State',
            name: 'Warriors',
            fullName: 'Golden State Warriors',
            conference: 'West',
            division: 'Pacific',
          },
          score: 0,
          record: '44-35',
          leaders: ['Curry 27.1 PPG'],
        },
        nationalBroadcasts: ['TNT'],
        arena: 'Chase Center',
        city: 'San Francisco',
        favoriteRank: 0,
      },
      {
        id: 'game-scheduled-bucks-cavs',
        provider: 'mock-nba',
        status: 'scheduled',
        title: 'Bucks at Cavaliers',
        startTime: iso(4),
        isLive: false,
        isFinal: false,
        away: {
          team: {
            id: 'mil',
            slug: 'milwaukee-bucks',
            code: 'MIL',
            city: 'Milwaukee',
            name: 'Bucks',
            fullName: 'Milwaukee Bucks',
            conference: 'East',
            division: 'Central',
          },
          score: 0,
          record: '48-31',
          leaders: ['Antetokounmpo 30.2 PPG'],
        },
        home: {
          team: {
            id: 'cle',
            slug: 'cleveland-cavaliers',
            code: 'CLE',
            city: 'Cleveland',
            name: 'Cavaliers',
            fullName: 'Cleveland Cavaliers',
            conference: 'East',
            division: 'Central',
          },
          score: 0,
          record: '49-30',
          leaders: ['Mitchell 26.5 PPG'],
        },
        nationalBroadcasts: ['NBA TV'],
        arena: 'Rocket Mortgage FieldHouse',
        city: 'Cleveland',
        favoriteRank: 0,
      },
    ]
  },
  async getStandings(): Promise<StandingsEntry[]> {
    return [
      {
        team: {
          id: 'bos',
          slug: 'boston-celtics',
          code: 'BOS',
          city: 'Boston',
          name: 'Celtics',
          fullName: 'Boston Celtics',
          conference: 'East',
          division: 'Atlantic',
        },
        wins: 60,
        losses: 19,
        pct: 0.759,
        conference: 'East',
        rank: 1,
        streak: 'W3',
      },
      {
        team: {
          id: 'mil',
          slug: 'milwaukee-bucks',
          code: 'MIL',
          city: 'Milwaukee',
          name: 'Bucks',
          fullName: 'Milwaukee Bucks',
          conference: 'East',
          division: 'Central',
        },
        wins: 48,
        losses: 31,
        pct: 0.608,
        conference: 'East',
        rank: 2,
        streak: 'W1',
      },
      {
        team: {
          id: 'cle',
          slug: 'cleveland-cavaliers',
          code: 'CLE',
          city: 'Cleveland',
          name: 'Cavaliers',
          fullName: 'Cleveland Cavaliers',
          conference: 'East',
          division: 'Central',
        },
        wins: 49,
        losses: 30,
        pct: 0.62,
        conference: 'East',
        rank: 3,
        streak: 'L1',
      },
      {
        team: {
          id: 'okc',
          slug: 'oklahoma-city-thunder',
          code: 'OKC',
          city: 'Oklahoma City',
          name: 'Thunder',
          fullName: 'Oklahoma City Thunder',
          conference: 'West',
          division: 'Northwest',
        },
        wins: 55,
        losses: 24,
        pct: 0.696,
        conference: 'West',
        rank: 1,
        streak: 'W2',
      },
      {
        team: {
          id: 'den',
          slug: 'denver-nuggets',
          code: 'DEN',
          city: 'Denver',
          name: 'Nuggets',
          fullName: 'Denver Nuggets',
          conference: 'West',
          division: 'Northwest',
        },
        wins: 54,
        losses: 25,
        pct: 0.684,
        conference: 'West',
        rank: 2,
        streak: 'W4',
      },
    ]
  },
  async getTeamProfile(teamId: string): Promise<TeamProfile | null> {
    const profiles: Record<string, TeamProfile> = {
      bos: {
        team: {
          id: 'bos',
          slug: 'boston-celtics',
          code: 'BOS',
          city: 'Boston',
          name: 'Celtics',
          fullName: 'Boston Celtics',
          conference: 'East',
          division: 'Atlantic',
        },
        venue: 'TD Garden',
        championships: 18,
        coach: 'Joe Mazzulla',
        founded: 1946,
        summary: 'Boston leans on spacing, switching, and a deep two-way rotation.',
      },
      lal: {
        team: {
          id: 'lal',
          slug: 'los-angeles-lakers',
          code: 'LAL',
          city: 'Los Angeles',
          name: 'Lakers',
          fullName: 'Los Angeles Lakers',
          conference: 'West',
          division: 'Pacific',
        },
        venue: 'Crypto.com Arena',
        championships: 17,
        coach: 'Darvin Ham',
        founded: 1947,
        summary: 'The Lakers blend rim pressure, transition scoring, and star creation.',
      },
    }

    return profiles[teamId] ?? null
  },
  async getPlayerProfile(playerId: string): Promise<PlayerProfile | null> {
    const profiles: Record<string, PlayerProfile> = {
      'jalen-brunson': {
        player: {
          id: 'jalen-brunson',
          slug: 'jalen-brunson',
          firstName: 'Jalen',
          lastName: 'Brunson',
          fullName: 'Jalen Brunson',
          jersey: '11',
          position: 'G',
          teamId: 'nyk',
          teamCode: 'NYK',
        },
        height: '6-2',
        weight: '190',
        age: 28,
        experience: 6,
        college: 'Villanova',
        country: 'USA',
        summary: 'Crafty pick-and-roll scorer with elite footwork and late-clock shotmaking.',
      },
      'jayson-tatum': {
        player: {
          id: 'jayson-tatum',
          slug: 'jayson-tatum',
          firstName: 'Jayson',
          lastName: 'Tatum',
          fullName: 'Jayson Tatum',
          jersey: '0',
          position: 'F',
          teamId: 'bos',
          teamCode: 'BOS',
        },
        height: '6-8',
        weight: '210',
        age: 27,
        experience: 8,
        college: 'Duke',
        country: 'USA',
        summary: 'Three-level wing scorer who creates advantages without sacrificing defense.',
      },
    }

    return profiles[playerId] ?? null
  },
  async getBoxScore(gameId: string): Promise<BoxScoreSummary | null> {
    return {
      gameId,
      updatedAt: new Date().toISOString(),
      topPerformers: [
        {
          playerId: 'jayson-tatum',
          playerName: 'Jayson Tatum',
          teamId: 'bos',
          minutes: '36',
          points: 29,
          rebounds: 9,
          assists: 6,
          steals: 1,
          blocks: 1,
        },
        {
          playerId: 'jalen-brunson',
          playerName: 'Jalen Brunson',
          teamId: 'nyk',
          minutes: '35',
          points: 31,
          rebounds: 4,
          assists: 7,
          steals: 2,
          blocks: 0,
        },
      ],
    }
  },
  async getPlayByPlay(gameId: string): Promise<PlayByPlayEvent[]> {
    return [
      {
        id: `${gameId}-1`,
        gameId,
        time: '03:11',
        period: 4,
        teamId: 'bos',
        summary: 'Tatum hits a pull-up three from the left wing.',
        score: '108-109',
      },
      {
        id: `${gameId}-2`,
        gameId,
        time: '02:48',
        period: 4,
        teamId: 'nyk',
        summary: 'Brunson answers with a driving layup in transition.',
        score: '110-109',
      },
      {
        id: `${gameId}-3`,
        gameId,
        time: '02:14',
        period: 4,
        teamId: 'bos',
        summary: 'Holiday finds Porzingis for a dunk out of the short roll.',
        score: '110-111',
      },
    ]
  },
}

export function getNbaProvider(): NbaProvider {
  return activeProvider
}

function scoreFavoriteRank(game: GameSummary, preferences: UserPreferences) {
  const codes = new Set(preferences.favoriteTeamCodes)
  let rank = 0

  if (codes.has(game.home.team.code)) rank += 2
  if (codes.has(game.away.team.code)) rank += 2
  if (game.isLive) rank += 1

  return rank
}

export async function getHomeDashboardData(): Promise<HomeDashboardData> {
  const preferences = readPreferences()
  const provider = getNbaProvider()
  const cacheKey = 'home-dashboard'
  const hasFavorites = preferences.favoriteTeamCodes.length > 0
  const cached = nbaCache.get<HomeDashboardData>(cacheKey)

  if (cached) return cached

  const [games, standings] = await Promise.all([provider.getTodayGames(), provider.getStandings()])

  const rankedGames = games
    .map((game) => ({
      ...game,
      favoriteRank: scoreFavoriteRank(game, preferences),
    }))
    .sort((a, b) => {
      if (b.favoriteRank !== a.favoriteRank) return b.favoriteRank - a.favoriteRank
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    })

  const payload: HomeDashboardData = {
    generatedAt: new Date().toISOString(),
    liveGames: rankedGames.filter((game) => game.isLive),
    upcomingGames: rankedGames.filter((game) => game.status === 'scheduled').slice(0, 6),
    favoriteGames: hasFavorites ? rankedGames.filter((game) => game.favoriteRank > 0).slice(0, 4) : rankedGames.slice(0, 4),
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
