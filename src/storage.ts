const FAV_PLAYERS_KEY = 'baize:favPlayers:v1'
const FAV_MATCHES_KEY = 'baize:favMatches:v1'

export function loadFavoritePlayers(): number[] {
  try {
    const raw = localStorage.getItem(FAV_PLAYERS_KEY)
    if (!raw) return [5, 12] // Default follow Trump & O'Sullivan subtly on first load? Better: empty or let user add.
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : []
  } catch {
    return []
  }
}

export function saveFavoritePlayers(ids: number[]): void {
  try {
    localStorage.setItem(FAV_PLAYERS_KEY, JSON.stringify(Array.from(new Set(ids))))
  } catch {
    // Ignore storage quota issues
  }
}

export function loadFavoriteMatches(): string[] {
  try {
    const raw = localStorage.getItem(FAV_MATCHES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveFavoriteMatches(keys: string[]): void {
  try {
    localStorage.setItem(FAV_MATCHES_KEY, JSON.stringify(Array.from(new Set(keys))))
  } catch {
    // Ignore storage quota issues
  }
}
