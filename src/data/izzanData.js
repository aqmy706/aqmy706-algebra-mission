// =============================================================
//  Izzan Math Adventure — soalan aritmetik bertema angkasa.
//  Aras jawapan pilihan (multiple choice) — sesuai pelajar muda.
// =============================================================

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Jana 4 pilihan (1 betul + 3 pengganggu berdekatan).
function makeOptions(answer) {
  const opts = new Set([answer])
  while (opts.size < 4) {
    const delta = rnd(1, 9) * (Math.random() < 0.5 ? -1 : 1)
    const cand = answer + delta
    if (cand >= 0) opts.add(cand)
  }
  return shuffle([...opts])
}

// --- Penjana ikut aras ---
function genBumi() {
  if (Math.random() < 0.5) {
    const a = rnd(1, 12), b = rnd(1, 12)
    return finalize(`${a} + ${b}`, a + b)
  }
  const a = rnd(5, 20), b = rnd(1, a)
  return finalize(`${a} − ${b}`, a - b)
}

function genMarikh() {
  switch (rnd(1, 3)) {
    case 1: { const a = rnd(15, 60), b = rnd(15, 40); return finalize(`${a} + ${b}`, a + b) }
    case 2: { const a = rnd(40, 99), b = rnd(10, a); return finalize(`${a} − ${b}`, a - b) }
    default: { const a = rnd(2, 9), b = rnd(2, 9); return finalize(`${a} × ${b}`, a * b) }
  }
}

function genBintang() {
  switch (rnd(1, 3)) {
    case 1: { const a = rnd(3, 12), b = rnd(3, 12); return finalize(`${a} × ${b}`, a * b) }
    case 2: { const x = rnd(2, 12), m = rnd(2, 12); return finalize(`${x * m} ÷ ${m}`, x) }
    default: { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(1, 9); return finalize(`${a} × ${b} + ${c}`, a * b + c) }
  }
}

function finalize(text, answer) {
  return { text: `${text} = ?`, answer, options: makeOptions(answer) }
}

export const IZZAN_LEVELS = [
  { id: 'bumi', name: 'Planet Bumi', emoji: '🌍', desc: 'Tambah & tolak mudah', gen: genBumi },
  { id: 'marikh', name: 'Planet Marikh', emoji: '🔴', desc: 'Nombor lebih besar + darab', gen: genMarikh },
  { id: 'bintang', name: 'Galaksi Bintang', emoji: '🌟', desc: 'Darab, bahagi & cabaran', gen: genBintang },
]

export const IZZAN_QUESTIONS_PER_ROUND = 8

// Bina satu pusingan; cuba elak soalan berulang.
export function buildIzzanRound(levelIndex) {
  const gen = IZZAN_LEVELS[levelIndex].gen
  const seen = new Set()
  const out = []
  let guard = 0
  while (out.length < IZZAN_QUESTIONS_PER_ROUND && guard < 200) {
    guard++
    const q = gen()
    if (seen.has(q.text)) continue
    seen.add(q.text)
    out.push(q)
  }
  return out
}
