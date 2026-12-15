const CLIENT_KEY = 'wp_client_id'

export function apiBase() {
  const raw = import.meta.env.VITE_API_URL
  if (!raw || typeof raw !== 'string') return ''
  return raw.trim().replace(/\/$/, '')
}

export function clientId() {
  try {
    const existing = localStorage.getItem(CLIENT_KEY)
    if (existing) return existing
    const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(CLIENT_KEY, id)
    return id
  } catch {
    return 'local'
  }
}
