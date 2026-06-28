// =============================================================
//  Klien API papan pendahulu global (Laravel + MySQL).
// =============================================================

// ⚙️ Subdomain API Laravel.
export const API_BASE = 'https://skor.elhumaira.com'

const TIMEOUT_MS = 6000

function controller() {
  const c = new AbortController()
  const t = setTimeout(() => c.abort(), TIMEOUT_MS)
  return { signal: c.signal, done: () => clearTimeout(t) }
}

// Ambil senarai skor. opts: { game, period, limit }
export async function fetchScores({ game = 'all', period = 'all', limit = 10 } = {}) {
  const { signal, done } = controller()
  try {
    const qs = new URLSearchParams({ game, period, limit: String(limit) })
    const res = await fetch(`${API_BASE}/api/scores?${qs.toString()}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    done()
  }
}

// Hantar satu rekod skor. Pulangkan rekod tersimpan (ada id DB).
export async function postScore(entry) {
  const { signal, done } = controller()
  try {
    const res = await fetch(`${API_BASE}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(entry),
      signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    done()
  }
}
