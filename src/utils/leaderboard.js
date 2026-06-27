// =============================================================
//  Papan Pendahulu (Leaderboard) — simpan dalam localStorage.
//  Tiada database; data kekal dalam pelayar peranti ini sahaja.
//  Sesuai untuk satu skrin kelas — pelajar bergilir-gilir cabar.
// =============================================================

const KEY = 'algebra_leaderboard_v1'
const MAX_KEEP = 25 // simpan sehingga 25 rekod; biasanya papar Top 5

// Susunan rank:
//  1) markah tertinggi dahulu (biasanya semua 5/5)
//  2) masa terpantas dahulu  ← pembeza utama
//  3) XP tertinggi (bonus tanpa hint) sebagai pemecah seri
function compare(a, b) {
  if (b.score !== a.score) return b.score - a.score
  if (a.timeSec !== b.timeSec) return a.timeSec - b.timeSec
  return b.xp - a.xp
}

export function loadBoard() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.slice().sort(compare) : []
  } catch {
    return []
  }
}

// Tambah satu rekod, susun semula, simpan & pulangkan papan terkini.
export function saveScore(entry) {
  const board = loadBoard()
  board.push(entry)
  board.sort(compare)
  const trimmed = board.slice(0, MAX_KEEP)
  try {
    localStorage.setItem(KEY, JSON.stringify(trimmed))
  } catch {
    /* localStorage penuh/disekat — abaikan */
  }
  return trimmed
}

export function clearBoard() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* abaikan */
  }
}

// Kedudukan (1-based) sesuatu rekod dalam papan; 0 jika tiada.
export function rankOf(board, id) {
  const i = board.findIndex((e) => e.id === id)
  return i === -1 ? 0 : i + 1
}

// Format saat -> "1m 05s" atau "42.3s"
export function formatTime(sec) {
  if (sec == null) return '-'
  if (sec >= 60) {
    const m = Math.floor(sec / 60)
    const s = Math.round(sec % 60)
    return `${m}m ${String(s).padStart(2, '0')}s`
  }
  return `${sec.toFixed(1)}s`
}

// Jana id unik untuk satu rekod.
export function newId() {
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`
}
