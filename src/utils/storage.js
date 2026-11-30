/**
 * Thin, fail-safe wrapper around localStorage.
 * Storage can throw (private mode, quota exceeded, disabled cookies) —
 * the app should keep working in memory when that happens.
 */
export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
