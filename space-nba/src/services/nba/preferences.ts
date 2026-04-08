import type { UserPreferences } from '../../types/nba'

export const NBA_PREFERENCES_KEY = 'nba-space:user-preferences:v1'
export const NBA_API_KEY_STORAGE_KEY = 'nba-space:balldontlie-api-key:v1'

const fallbackPreferences: UserPreferences = {
  favoriteTeamIds: [],
  favoritePlayerIds: [],
  favoriteTeamCodes: [],
  themeDensity: 'comfortable',
}

function hasWindow() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function readPreferences(): UserPreferences {
  if (!hasWindow()) return fallbackPreferences

  try {
    const raw = window.localStorage.getItem(NBA_PREFERENCES_KEY)
    if (!raw) return fallbackPreferences

    const parsed = JSON.parse(raw) as Partial<UserPreferences>
    return {
      favoriteTeamIds: Array.isArray(parsed.favoriteTeamIds) ? parsed.favoriteTeamIds : [],
      favoritePlayerIds: Array.isArray(parsed.favoritePlayerIds) ? parsed.favoritePlayerIds : [],
      favoriteTeamCodes: Array.isArray(parsed.favoriteTeamCodes) ? parsed.favoriteTeamCodes : [],
      themeDensity: parsed.themeDensity === 'compact' ? 'compact' : 'comfortable',
    }
  } catch {
    return fallbackPreferences
  }
}

export function writePreferences(next: UserPreferences) {
  if (!hasWindow()) return
  window.localStorage.setItem(NBA_PREFERENCES_KEY, JSON.stringify(next))
}

export function toggleFavoriteTeam(teamId: string, teamCode: string) {
  const current = readPreferences()
  const hasTeam = current.favoriteTeamIds.includes(teamId)

  const next: UserPreferences = {
    ...current,
    favoriteTeamIds: hasTeam
      ? current.favoriteTeamIds.filter((id) => id !== teamId)
      : [...current.favoriteTeamIds, teamId],
    favoriteTeamCodes: hasTeam
      ? current.favoriteTeamCodes.filter((code) => code !== teamCode)
      : [...new Set([...current.favoriteTeamCodes, teamCode])],
  }

  writePreferences(next)
  return next
}

export function toggleFavoritePlayer(playerId: string) {
  const current = readPreferences()
  const hasPlayer = current.favoritePlayerIds.includes(playerId)

  const next: UserPreferences = {
    ...current,
    favoritePlayerIds: hasPlayer
      ? current.favoritePlayerIds.filter((id) => id !== playerId)
      : [...current.favoritePlayerIds, playerId],
  }

  writePreferences(next)
  return next
}

export function setThemeDensity(themeDensity: UserPreferences['themeDensity']) {
  const next: UserPreferences = {
    ...readPreferences(),
    themeDensity,
  }

  writePreferences(next)
  return next
}

export function readBallDontLieApiKey() {
  if (!hasWindow()) return ''
  return window.localStorage.getItem(NBA_API_KEY_STORAGE_KEY) ?? ''
}

export function writeBallDontLieApiKey(apiKey: string) {
  if (!hasWindow()) return
  const normalized = apiKey.trim()
  if (normalized) {
    window.localStorage.setItem(NBA_API_KEY_STORAGE_KEY, normalized)
    return
  }
  window.localStorage.removeItem(NBA_API_KEY_STORAGE_KEY)
}
