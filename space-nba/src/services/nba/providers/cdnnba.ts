import type {
  BoxScoreSummary,
  GameStatus,
  GameSummary,
  GameTeamState,
  NbaProvider,
  PlayerProfile,
  PlayByPlayEvent,
  ScheduleQuery,
  StandingsEntry,
  TeamProfile,
  TeamSummary,
} from '../../../types/nba'

const SCHEDULE_URL = 'https://cdn.nba.com/static/json/staticData/scheduleLeagueV2_1.json'
const SCOREBOARD_URL = 'https://cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json'
const BOXSCORE_BASE = 'https://cdn.nba.com/static/json/liveData/boxscore/boxscore_'
const PLAYBYPLAY_BASE = 'https://cdn.nba.com/static/json/liveData/playbyplay/playbyplay_'

const TEAM_META: Record<string, { conf: string; div: string; city: string; name: string }> = {
  ATL: { conf: 'East', div: 'Southeast', city: 'Atlanta', name: 'Hawks' },
  BOS: { conf: 'East', div: 'Atlantic', city: 'Boston', name: 'Celtics' },
  BKN: { conf: 'East', div: 'Atlantic', city: 'Brooklyn', name: 'Nets' },
  CHA: { conf: 'East', div: 'Southeast', city: 'Charlotte', name: 'Hornets' },
  CHI: { conf: 'East', div: 'Central', city: 'Chicago', name: 'Bulls' },
  CLE: { conf: 'East', div: 'Central', city: 'Cleveland', name: 'Cavaliers' },
  DET: { conf: 'East', div: 'Central', city: 'Detroit', name: 'Pistons' },
  IND: { conf: 'East', div: 'Central', city: 'Indiana', name: 'Pacers' },
  MIA: { conf: 'East', div: 'Southeast', city: 'Miami', name: 'Heat' },
  MIL: { conf: 'East', div: 'Central', city: 'Milwaukee', name: 'Bucks' },
  NYK: { conf: 'East', div: 'Atlantic', city: 'New York', name: 'Knicks' },
  ORL: { conf: 'East', div: 'Southeast', city: 'Orlando', name: 'Magic' },
  PHI: { conf: 'East', div: 'Atlantic', city: 'Philadelphia', name: '76ers' },
  TOR: { conf: 'East', div: 'Atlantic', city: 'Toronto', name: 'Raptors' },
  WAS: { conf: 'East', div: 'Southeast', city: 'Washington', name: 'Wizards' },
  DAL: { conf: 'West', div: 'Southwest', city: 'Dallas', name: 'Mavericks' },
  DEN: { conf: 'West', div: 'Northwest', city: 'Denver', name: 'Nuggets' },
  GSW: { conf: 'West', div: 'Pacific', city: 'Golden State', name: 'Warriors' },
  HOU: { conf: 'West', div: 'Southwest', city: 'Houston', name: 'Rockets' },
  LAC: { conf: 'West', div: 'Pacific', city: 'Los Angeles', name: 'Clippers' },
  LAL: { conf: 'West', div: 'Pacific', city: 'Los Angeles', name: 'Lakers' },
  MEM: { conf: 'West', div: 'Southwest', city: 'Memphis', name: 'Grizzlies' },
  MIN: { conf: 'West', div: 'Northwest', city: 'Minnesota', name: 'Timberwolves' },
  NOP: { conf: 'West', div: 'Southwest', city: 'New Orleans', name: 'Pelicans' },
  OKC: { conf: 'West', div: 'Northwest', city: 'Oklahoma City', name: 'Thunder' },
  PHX: { conf: 'West', div: 'Pacific', city: 'Phoenix', name: 'Suns' },
  POR: { conf: 'West', div: 'Northwest', city: 'Portland', name: 'Trail Blazers' },
  SAC: { conf: 'West', div: 'Pacific', city: 'Sacramento', name: 'Kings' },
  SAS: { conf: 'West', div: 'Southwest', city: 'San Antonio', name: 'Spurs' },
  UTA: { conf: 'West', div: 'Northwest', city: 'Utah', name: 'Jazz' },
}

interface CdnTeam {
  teamId: number
  teamTricode: string
  teamCity: string
  teamName: string
  score?: number
  wins?: number
  losses?: number
}

interface CdnGame {
  gameId: string
  gameStatus: number
  gameStatusText: string
  gameTimeUTC: string
  gameEt?: string
  homeTeam: CdnTeam
  awayTeam: CdnTeam
  arenaName?: string
  arenaCity?: string
  period?: number
  gameClock?: string
  gameCode?: string
  gameLabel?: string
  seriesText?: string
  gameLeaders?: {
    homeLeaders?: CdnGameLeaders
    awayLeaders?: CdnGameLeaders
  }
}

interface CdnGameLeaders {
  personId: number
  name: string
  jerseyNum: string
  position: string
  teamTricode: string
  points: number
  rebounds: number
  assists: number
}

interface CdnScoreboard {
  scoreboard: {
    gameDate: string
    games: CdnGame[]
  }
}

interface CdnScheduleEntry {
  gameDate: string
  games: CdnGame[]
}

interface CdnSchedule {
  leagueSchedule: {
    seasonYear: string
    gameDates: CdnScheduleEntry[]
  }
}

interface CdnBoxscore {
  game: {
    gameId: string
    gameStatus: number
    homeTeam: CdnBoxTeam
    awayTeam: CdnBoxTeam
  }
}

interface CdnBoxTeam {
  teamId: number
  teamTricode: string
  teamCity: string
  teamName: string
  score: number
  players: CdnBoxPlayer[]
}

interface CdnBoxPlayer {
  personId: number
  firstName: string
  familyName: string
  jerseyNum: string
  position: string
  minutes: string
  points: number
  rebounds: number
  assists: number
  steals: number
  blocks: number
}

interface CdnPlayByPlay {
  game: {
    gameId: string
    actions: CdnPlayAction[]
  }
}

interface CdnPlayAction {
  actionNumber: number
  clock: string
  period: number
  teamTricode?: string
  description: string
  scoreHome?: string
  scoreAway?: string
}

// --- Cached state ---
let cachedSchedule: CdnSchedule | null = null
let scheduleCachedAt = 0
const SCHEDULE_TTL_MS = 12 * 60 * 60 * 1000 // 12 hours

// cdn.nba.com does not send Access-Control-Allow-Origin, so fetch through a
// public CORS proxy. We try a primary and a fallback; both return the raw JSON.
const PROXIES: Array<(url: string) => string> = [
  (url) => `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(url)}`,
  (url) => `https://cors.eu.org/${url}`,
]

async function fetchJson<T>(url: string): Promise<T> {
  let lastErr: unknown
  for (const wrap of PROXIES) {
    try {
      const res = await fetch(wrap(url), {
        headers: { Accept: 'application/json, text/plain, */*' },
      })
      if (!res.ok) throw new Error(`proxy status ${res.status}`)
      return (await res.json()) as T
    } catch (err) {
      lastErr = err
    }
  }
  throw new Error(`CDN fetch failed for ${url}: ${String(lastErr)}`)
}

function normalizeTeam(tricode: string, city?: string, name?: string): TeamSummary {
  const meta = TEAM_META[tricode] || { conf: '', div: '', city: city || '', name: name || tricode }
  return {
    id: tricode.toLowerCase(),
    slug: `${meta.city || city || ''}-${meta.name || name || tricode}`.toLowerCase().replace(/\s+/g, '-'),
    code: tricode,
    city: meta.city || city || '',
    name: meta.name || name || tricode,
    fullName: `${meta.city || city || ''} ${meta.name || name || tricode}`,
    conference: meta.conf,
    division: meta.div,
  }
}

function mapGameStatus(status: number, clock?: string): GameStatus {
  if (status === 3) return 'final'
  if (status === 2) return 'live'
  return 'scheduled'
}

function cdnTeamToGameTeamState(t: CdnTeam): GameTeamState {
  const wins = t.wins ?? 0
  const losses = t.losses ?? 0
  return {
    team: normalizeTeam(t.teamTricode, t.teamCity, t.teamName),
    score: t.score ?? 0,
    record: wins + losses > 0 ? `${wins}-${losses}` : undefined,
  }
}

function cdnGameToSummary(game: CdnGame): GameSummary {
  const status = mapGameStatus(game.gameStatus, game.gameClock)
  const home = cdnTeamToGameTeamState(game.homeTeam)
  const away = cdnTeamToGameTeamState(game.awayTeam)

  return {
    id: game.gameId,
    provider: 'cdnnba',
    status,
    title: `${away.team.code} @ ${home.team.code}`,
    startTime: game.gameTimeUTC,
    clock: game.gameClock || undefined,
    period: game.period || undefined,
    isLive: status === 'live',
    isFinal: status === 'final',
    home,
    away,
    nationalBroadcasts: [],
    arena: game.arenaName,
    city: game.arenaCity,
    favoriteRank: 0,
  }
}

async function getSchedule(): Promise<CdnSchedule> {
  const now = Date.now()
  if (cachedSchedule && now - scheduleCachedAt < SCHEDULE_TTL_MS) {
    return cachedSchedule
  }
  const data = await fetchJson<CdnSchedule>(SCHEDULE_URL)
  cachedSchedule = data
  scheduleCachedAt = now
  return data
}

function computeStandings(schedule: CdnSchedule): StandingsEntry[] {
  const recordMap: Record<string, { wins: number; losses: number }> = {}

  for (const dateEntry of schedule.leagueSchedule.gameDates) {
    for (const game of dateEntry.games) {
      // Only count regular season games (gameId starts with "002")
      if (!game.gameId.startsWith('002') || game.gameStatus !== 3) continue

      const homeTri = game.homeTeam.teamTricode
      const awayTri = game.awayTeam.teamTricode
      const homeScore = game.homeTeam.score ?? 0
      const awayScore = game.awayTeam.score ?? 0

      if (!recordMap[homeTri]) recordMap[homeTri] = { wins: 0, losses: 0 }
      if (!recordMap[awayTri]) recordMap[awayTri] = { wins: 0, losses: 0 }

      if (homeScore > awayScore) {
        recordMap[homeTri].wins++
        recordMap[awayTri].losses++
      } else if (awayScore > homeScore) {
        recordMap[awayTri].wins++
        recordMap[homeTri].losses++
      }
    }
  }

  const entries: StandingsEntry[] = []
  for (const [tricode, record] of Object.entries(recordMap)) {
    const meta = TEAM_META[tricode]
    if (!meta) continue
    const total = record.wins + record.losses
    entries.push({
      team: normalizeTeam(tricode, meta.city, meta.name),
      wins: record.wins,
      losses: record.losses,
      pct: total > 0 ? record.wins / total : 0,
      conference: meta.conf,
      rank: 0,
      streak: '',
    })
  }

  // Sort each conference by pct desc, then wins desc
  const east = entries.filter((e) => e.conference === 'East').sort((a, b) => b.pct - a.pct || b.wins - a.wins)
  const west = entries.filter((e) => e.conference === 'West').sort((a, b) => b.pct - a.pct || b.wins - a.wins)

  east.forEach((e, i) => { e.rank = i + 1 })
  west.forEach((e, i) => { e.rank = i + 1 })

  return [...east, ...west]
}

// --- Provider implementation ---

async function getTodayGames(query?: ScheduleQuery): Promise<GameSummary[]> {
  // Try live scoreboard first for today's games
  try {
    const scoreboard = await fetchJson<CdnScoreboard>(SCOREBOARD_URL)
    let games = scoreboard.scoreboard.games.map(cdnGameToSummary)

    // If scoreboard has no games (off-season), fall back to schedule for today
    if (games.length === 0) {
      const today = query?.date ?? new Date().toISOString().slice(0, 10)
      const schedule = await getSchedule()
      const dateEntry = schedule.leagueSchedule.gameDates.find((d) => d.gameDate === today)
      if (dateEntry) {
        games = dateEntry.games.map(cdnGameToSummary)
      }
    }

    if (query?.teamIds?.length) {
      const teamIds = new Set(query.teamIds.map((id) => id.toLowerCase()))
      games = games.filter((g) => teamIds.has(g.home.team.id) || teamIds.has(g.away.team.id))
    }

    return query?.limit ? games.slice(0, query.limit) : games
  } catch {
    // Fallback to schedule
    const today = query?.date ?? new Date().toISOString().slice(0, 10)
    const schedule = await getSchedule()
    const dateEntry = schedule.leagueSchedule.gameDates.find((d) => d.gameDate === today)
    let games = dateEntry ? dateEntry.games.map(cdnGameToSummary) : []

    if (query?.teamIds?.length) {
      const teamIds = new Set(query.teamIds.map((id) => id.toLowerCase()))
      games = games.filter((g) => teamIds.has(g.home.team.id) || teamIds.has(g.away.team.id))
    }

    return query?.limit ? games.slice(0, query.limit) : games
  }
}

async function getStandings(): Promise<StandingsEntry[]> {
  const schedule = await getSchedule()
  return computeStandings(schedule)
}

async function getTeamProfile(teamId: string): Promise<TeamProfile | null> {
  // Try to find team info from schedule data
  const tri = teamId.toUpperCase()
  const meta = TEAM_META[tri]
  if (!meta) {
    // Try matching by lowercase id
    const entry = Object.entries(TEAM_META).find(([key]) => key.toLowerCase() === teamId.toLowerCase())
    if (!entry) return null
    const [key, m] = entry
    return {
      team: normalizeTeam(key, m.city, m.name),
      summary: `The ${m.city} ${m.name} compete in the ${m.conf}ern conference.`,
    }
  }
  return {
    team: normalizeTeam(tri, meta.city, meta.name),
    summary: `The ${meta.city} ${meta.name} compete in the ${meta.conf}ern conference, ${meta.div} division.`,
  }
}

async function getPlayerProfile(_playerId: string): Promise<PlayerProfile | null> {
  // CDN doesn't have a player profile endpoint — return null
  return null
}

async function getBoxScore(gameId: string): Promise<BoxScoreSummary | null> {
  try {
    const data = await fetchJson<CdnBoxscore>(`${BOXSCORE_BASE}${gameId}.json`)
    const allPlayers = [...(data.game.homeTeam.players || []), ...(data.game.awayTeam.players || [])]

    const topPerformers = allPlayers
      .filter((p) => p.points > 0 || p.rebounds > 0 || p.assists > 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, 10)
      .map((p) => ({
        playerId: String(p.personId),
        playerName: `${p.firstName} ${p.familyName}`,
        teamId: '',
        minutes: p.minutes,
        points: p.points,
        rebounds: p.rebounds,
        assists: p.assists,
        steals: p.steals,
        blocks: p.blocks,
      }))

    return {
      gameId,
      updatedAt: new Date().toISOString(),
      topPerformers,
    }
  } catch {
    return { gameId, updatedAt: new Date().toISOString(), topPerformers: [] }
  }
}

async function getPlayByPlay(gameId: string): Promise<PlayByPlayEvent[]> {
  try {
    const data = await fetchJson<CdnPlayByPlay>(`${PLAYBYPLAY_BASE}${gameId}.json`)
    return (data.game.actions || []).map((a) => ({
      id: String(a.actionNumber),
      gameId,
      time: a.clock,
      period: a.period,
      teamId: a.teamTricode?.toLowerCase(),
      summary: a.description,
      score: a.scoreHome && a.scoreAway ? `${a.scoreAway}-${a.scoreHome}` : undefined,
    }))
  } catch {
    return []
  }
}

export function createCdnNbaProvider(): NbaProvider {
  return {
    id: 'cdnnba',
    label: 'NBA CDN (Live)',
    getTodayGames,
    getStandings,
    getTeamProfile,
    getPlayerProfile,
    getBoxScore,
    getPlayByPlay,
  }
}
