interface CacheEntry<T> {
  expiresAt: number
  value: T
}

export class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>()

  get<T>(key: string): T | null {
    const entry = this.store.get(key)
    if (!entry) return null

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }

    return entry.value as T
  }

  set<T>(key: string, value: T, ttlMs: number) {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    })
  }

  clear(key?: string) {
    if (key) {
      this.store.delete(key)
      return
    }

    this.store.clear()
  }
}

export const nbaCache = new MemoryCache()

export const CACHE_TTL = {
  liveGames: 15 * 1000,
  schedule: 60 * 1000,
  profiles: 10 * 60 * 1000,
  standings: 10 * 60 * 1000,
  finishedGameDetails: 5 * 60 * 1000,
} as const
