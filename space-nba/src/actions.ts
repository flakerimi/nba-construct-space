import { getHomeDashboardData, getTodayGames, getStandings, getTeamProfile, getBoxScore } from './services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from './services/nba/preferences'
import type { GameSummary, StandingsEntry } from './types/nba'

function formatGame(g: GameSummary) {
  const status = g.isLive
    ? `🔴 LIVE ${g.clock || ''} Q${g.period || '?'}`
    : g.isFinal
      ? '✅ Final'
      : `⏰ ${new Date(g.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`

  return `${g.away.team.code} ${g.away.score} @ ${g.home.team.code} ${g.home.score} — ${status}`
}

function formatStanding(e: StandingsEntry) {
  return `#${e.rank} ${e.team.fullName} (${e.wins}-${e.losses}, ${e.pct.toFixed(3)}) ${e.conference}`
}

export const actions = {
  get_dashboard: {
    description: 'Get full NBA dashboard: live games, favorites, upcoming, and top standings',
    params: {},
    run: async () => {
      const data = await getHomeDashboardData()
      const prefs = readPreferences()
      return {
        live_games: data.liveGames.map(formatGame),
        favorite_games: data.favoriteGames.map(formatGame),
        upcoming_games: data.upcomingGames.map(formatGame),
        top_standings: data.standings.slice(0, 10).map(formatStanding),
        favorite_teams: prefs.favoriteTeamCodes,
        updated_at: data.generatedAt,
      }
    },
  },

  get_scores: {
    description: 'Get today\'s NBA scores. Optionally filter by status: live, final, upcoming.',
    params: {
      status: { type: 'string', description: 'Filter: "live", "final", "upcoming", or "all" (default)', required: false },
    },
    run: async (p: { status?: string }) => {
      const games = await getTodayGames()
      let filtered = games
      if (p.status === 'live') filtered = games.filter(g => g.isLive)
      else if (p.status === 'final') filtered = games.filter(g => g.isFinal)
      else if (p.status === 'upcoming') filtered = games.filter(g => !g.isLive && !g.isFinal)

      return {
        count: filtered.length,
        games: filtered.map(g => ({
          id: g.id,
          summary: formatGame(g),
          away: { team: g.away.team.fullName, code: g.away.team.code, score: g.away.score, leaders: g.away.leaders },
          home: { team: g.home.team.fullName, code: g.home.team.code, score: g.home.score, leaders: g.home.leaders },
          status: g.status,
          clock: g.clock,
          period: g.period,
          broadcasts: g.nationalBroadcasts,
          arena: g.arena,
        })),
      }
    },
  },

  get_standings: {
    description: 'Get NBA standings. Optionally filter by conference: East or West.',
    params: {
      conference: { type: 'string', description: '"East", "West", or "all" (default)', required: false },
    },
    run: async (p: { conference?: string }) => {
      const standings = await getStandings()
      let filtered = standings
      if (p.conference === 'East' || p.conference === 'West') {
        filtered = standings.filter(e => e.conference === p.conference)
      }
      return {
        count: filtered.length,
        standings: filtered.map(e => ({
          rank: e.rank,
          team: e.team.fullName,
          code: e.team.code,
          conference: e.conference,
          wins: e.wins,
          losses: e.losses,
          pct: e.pct.toFixed(3),
          games_back: e.gamesBack,
          streak: e.streak,
        })),
      }
    },
  },

  get_team_info: {
    description: 'Get detailed profile for a specific NBA team by team ID',
    params: {
      team_id: { type: 'string', description: 'Team ID (e.g. "bos", "lal", "nyk")', required: true },
    },
    run: async (p: { team_id: string }) => {
      const profile = await getTeamProfile(p.team_id)
      if (!profile) return { error: `Team '${p.team_id}' not found` }
      return {
        team: profile.team.fullName,
        code: profile.team.code,
        conference: profile.team.conference,
        division: profile.team.division,
        venue: profile.venue,
        coach: profile.coach,
        founded: profile.founded,
        championships: profile.championships,
        summary: profile.summary,
      }
    },
  },

  get_box_score: {
    description: 'Get box score / top performers for a specific game',
    params: {
      game_id: { type: 'string', description: 'Game ID from scores results', required: true },
    },
    run: async (p: { game_id: string }) => {
      const box = await getBoxScore(p.game_id)
      if (!box) return { error: `Box score not available for game '${p.game_id}'` }
      return {
        game_id: box.gameId,
        updated_at: box.updatedAt,
        top_performers: box.topPerformers.map(line => ({
          player: line.playerName,
          points: line.points,
          rebounds: line.rebounds,
          assists: line.assists,
          minutes: line.minutes,
        })),
      }
    },
  },

  get_favorites: {
    description: 'Get the user\'s favorite teams and their current records',
    params: {},
    run: async () => {
      const prefs = readPreferences()
      const standings = await getStandings()
      const favTeams = standings.filter(e =>
        prefs.favoriteTeamCodes.includes(e.team.code)
      )
      return {
        favorite_team_codes: prefs.favoriteTeamCodes,
        teams: favTeams.map(e => ({
          team: e.team.fullName,
          code: e.team.code,
          record: `${e.wins}-${e.losses}`,
          rank: e.rank,
          conference: e.conference,
        })),
      }
    },
  },

  toggle_favorite_team: {
    description: 'Add or remove a team from favorites',
    params: {
      team_id: { type: 'string', description: 'Team ID', required: true },
      team_code: { type: 'string', description: 'Team code (e.g. "BOS", "LAL")', required: true },
    },
    run: (p: { team_id: string; team_code: string }) => {
      const updated = toggleFavoriteTeam(p.team_id, p.team_code)
      const isFav = updated.favoriteTeamCodes.includes(p.team_code)
      return {
        action: isFav ? 'added' : 'removed',
        team_code: p.team_code,
        favorites: updated.favoriteTeamCodes,
      }
    },
  },
}
