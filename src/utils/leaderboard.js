// =============================================================
//  Sandaran papan pendahulu dalam localStorage (jika API gagal).
//  Bentuk rekod sama dengan API: { playerName, gameType, level,
//  score, total, xp, stars, timeSeconds, accuracyPercent, createdAt }
// =============================================================

const KEY = 'algebra_leaderboard_v2'
const MAX_KEEP = 100

const compare = (a, b) =>
  b.score - a.score || a.timeSeconds - b.timeSeconds || b.xp - a.xp

const newId = () => `${Date.now()}-${Math.floor(Math.random() * 100000)}`

function readAll() {
  try {
    const raw = localStorage.getItem(KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export function saveLocal(entry) {
  const all = readAll()
  const rec = { ...entry, id: newId(), createdAt: new Date().toISOString() }
  all.push(rec)
  all.sort(compare)
  try {
    localStorage.setItem(KEY, JSON.stringify(all.slice(0, MAX_KEEP)))
  } catch {
    /* abaikan */
  }
  return rec
}

function inPeriod(iso, period) {
  if (period === 'all' || !iso) return true
  const t = new Date(iso).getTime()
  const d = new Date()
  if (period === 'today') {
    d.setHours(0, 0, 0, 0)
    return t >= d.getTime()
  }
  if (period === 'week') {
    const day = (d.getDay() + 6) % 7 // Isnin = 0
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - day)
    return t >= d.getTime()
  }
  return true
}

export function loadLocal({ game = 'all', period = 'all', limit = 10 } = {}) {
  let arr = readAll()
  if (game !== 'all') arr = arr.filter((e) => (e.gameType || 'algebra') === game)
  arr = arr.filter((e) => inPeriod(e.createdAt, period))
  arr.sort(compare)
  return arr.slice(0, limit).map((e, i) => ({ ...e, rank: i + 1 }))
}

export function formatTime(sec) {
  if (sec == null) return '-'
  const n = Number(sec)
  if (n >= 60) {
    const m = Math.floor(n / 60)
    const s = Math.round(n % 60)
    return `${m}m ${String(s).padStart(2, '0')}s`
  }
  return `${n.toFixed(1)}s`
}
