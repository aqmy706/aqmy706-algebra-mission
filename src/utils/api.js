// =============================================================
//  Klien API papan pendahulu global (Laravel + SQLite).
//  Jika API gagal/tiada, game tetap berfungsi guna localStorage
//  (lihat leaderboard.js) sebagai sandaran.
// =============================================================

// ⚙️ Tukar ikut subdomain API Laravel anda (lihat algebra-api/SETUP-FORGE.md).
export const API_BASE = 'https://skor.elhumaira.com'

const TIMEOUT_MS = 6000

function withTimeout(promise, ms) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  return { signal: ctrl.signal, done: () => clearTimeout(t) }
}

// Ambil Top N daripada API. Lempar ralat jika gagal (caller akan fallback).
export async function fetchScores(limit = 5) {
  const { signal, done } = withTimeout(null, TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE}/api/scores?limit=${limit}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    done()
  }
}

// Hantar satu rekod skor ke API. Pulangkan rekod yang disimpan (ada id DB).
export async function postScore(entry) {
  const { signal, done } = withTimeout(null, TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: entry.name,
        score: entry.score,
        total: entry.total,
        xp: entry.xp,
        timeSec: entry.timeSec,
        levelName: entry.levelName,
        levelEmoji: entry.levelEmoji,
        modeTitle: entry.modeTitle,
        modeEmoji: entry.modeEmoji,
      }),
      signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    done()
  }
}
