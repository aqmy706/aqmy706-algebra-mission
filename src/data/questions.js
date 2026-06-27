// =============================================================
//  Penjana Soalan — Algebra Mission
//  Soalan DIJANA RAWAK setiap pusingan (tidak berulang).
//  Setiap level ada 2 mode; setiap mode ada fungsi gen() yang
//  memulangkan { equation, answer, hint } dengan nombor rawak.
//  Jawapan sentiasa integer & sah.
// =============================================================

export const QUESTIONS_PER_ROUND = 5

// --- Pembantu rawak ---
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const pick = (arr) => arr[rnd(0, arr.length - 1)]
const divisors = (n, allowed) => allowed.filter((d) => n % d === 0)

// =============================================================
//  PENJANA — LEVEL 1: BEGINNER (satu langkah, nombor kecil)
// =============================================================
function genBeginnerAdd() {
  switch (rnd(1, 4)) {
    case 1: { const x = rnd(2, 19), a = rnd(2, 12); return { equation: `x + ${a} = ${x + a}`, answer: x, hint: `Tolak ${a} daripada ${x + a}.` } }
    case 2: { const x = rnd(12, 30), a = rnd(2, 11); return { equation: `x − ${a} = ${x - a}`, answer: x, hint: `Tambah ${a} kepada ${x - a}.` } }
    case 3: { const x = rnd(2, 19), a = rnd(2, 15); return { equation: `${a} + x = ${x + a}`, answer: x, hint: `Tolak ${a} daripada ${x + a}.` } }
    default: { const x = rnd(2, 18), b = rnd(x + 2, 50); return { equation: `${b} − x = ${b - x}`, answer: x, hint: `Cari beza antara ${b} dan ${b - x}.` } }
  }
}
function genBeginnerMul() {
  switch (rnd(1, 3)) {
    case 1: { const x = rnd(2, 9), m = rnd(2, 9); return { equation: `${m}x = ${m * x}`, answer: x, hint: `Bahagi ${m * x} dengan ${m}.` } }
    case 2: { const x = rnd(2, 9), d = rnd(2, 9); return { equation: `x ÷ ${d} = ${x}`, answer: d * x, hint: `Darab ${x} dengan ${d}.` } }
    default: { const x = rnd(2, 9), q = rnd(2, 9); return { equation: `${x * q} ÷ x = ${q}`, answer: x, hint: `Bahagi ${x * q} dengan ${q}.` } }
  }
}

// =============================================================
//  PENJANA — LEVEL 2: EXPLORER (satu langkah, nombor besar)
// =============================================================
function genExplorerAdd() {
  switch (rnd(1, 4)) {
    case 1: { const x = rnd(11, 60), a = rnd(11, 45); return { equation: `x + ${a} = ${x + a}`, answer: x, hint: `Tolak ${a} daripada ${x + a}.` } }
    case 2: { const x = rnd(45, 99), a = rnd(11, 40); return { equation: `x − ${a} = ${x - a}`, answer: x, hint: `Tambah ${a} kepada ${x - a}.` } }
    case 3: { const x = rnd(11, 49), a = rnd(15, 50); return { equation: `${a} + x = ${x + a}`, answer: x, hint: `Tolak ${a} daripada ${x + a}.` } }
    default: { const x = rnd(11, 49), b = rnd(x + 15, 99); return { equation: `${b} − x = ${b - x}`, answer: x, hint: `Cari beza antara ${b} dan ${b - x}.` } }
  }
}
function genExplorerMul() {
  switch (rnd(1, 3)) {
    case 1: { const x = rnd(6, 15), m = rnd(6, 12); return { equation: `${m}x = ${m * x}`, answer: x, hint: `Bahagi ${m * x} dengan ${m}.` } }
    case 2: { const x = rnd(6, 12), d = rnd(5, 9); return { equation: `x ÷ ${d} = ${x}`, answer: d * x, hint: `Darab ${x} dengan ${d}.` } }
    default: { const x = rnd(6, 12), q = rnd(6, 11); return { equation: `${x * q} ÷ x = ${q}`, answer: x, hint: `Bahagi ${x * q} dengan ${q}.` } }
  }
}

// =============================================================
//  PENJANA — LEVEL 3: ALGEBRA HERO (dua langkah / banyak sebutan)
// =============================================================
function genHeroAdd() {
  switch (rnd(1, 4)) {
    case 1: { // x + a − b = c
      const x = rnd(20, 80), a = rnd(20, 60), b = rnd(5, a - 1), net = a - b, c = x + net
      return { equation: `x + ${a} − ${b} = ${c}`, answer: x, hint: `${a} − ${b} = ${net}, jadi x + ${net} = ${c}, x = ${c} − ${net}.` }
    }
    case 2: { // d − x − e = c
      const x = rnd(20, 80), e = rnd(20, 60), c = rnd(20, 90), d = x + e + c
      return { equation: `${d} − x − ${e} = ${c}`, answer: x, hint: `${d} − ${e} = ${d - e}, jadi ${d - e} − x = ${c}, x = ${d - e} − ${c}.` }
    }
    case 3: { // x − a + b = c (net negatif)
      const a = rnd(25, 50), b = rnd(5, a - 5), net = a - b, c = rnd(40, 90), x = c + net
      return { equation: `x − ${a} + ${b} = ${c}`, answer: x, hint: `−${a} + ${b} = −${net}, jadi x − ${net} = ${c}, x = ${c} + ${net}.` }
    }
    default: { // e + x − a = c
      const e = rnd(40, 90), a = rnd(10, e - 10), x = rnd(20, 70), c = e + x - a
      return { equation: `${e} + x − ${a} = ${c}`, answer: x, hint: `${e} − ${a} = ${e - a}, jadi ${e - a} + x = ${c}, x = ${c} − ${e - a}.` }
    }
  }
}
function genHeroMul() {
  switch (rnd(1, 4)) {
    case 1: { const x = rnd(8, 15), m = rnd(6, 12); return { equation: `${m}x = ${m * x}`, answer: x, hint: `Bahagi ${m * x} dengan ${m}.` } }
    case 2: { const x = rnd(8, 14), d = rnd(6, 9); return { equation: `x ÷ ${d} = ${x}`, answer: d * x, hint: `Darab ${x} dengan ${d}.` } }
    case 3: { // (x × m) ÷ n = c
      const x = rnd(4, 15), m = pick([2, 3, 4, 5, 6]), product = x * m
      const n = pick(divisors(product, [2, 3, 4]).length ? divisors(product, [2, 3, 4]) : [1]), c = product / n
      return { equation: `(x × ${m}) ÷ ${n} = ${c}`, answer: x, hint: `x × ${m} = ${product} (iaitu ${c} × ${n}), jadi x = ${product} ÷ ${m}.` }
    }
    default: { // (x ÷ k) × m = c
      const k = rnd(2, 4), q = rnd(3, 12), x = k * q, m = rnd(2, 5), c = q * m
      return { equation: `(x ÷ ${k}) × ${m} = ${c}`, answer: x, hint: `x ÷ ${k} = ${q} (iaitu ${c} ÷ ${m}), jadi x = ${q} × ${k}.` }
    }
  }
}

// =============================================================
//  PENJANA — LEVEL 4: MASTER X (persamaan dua langkah penuh)
// =============================================================
function genMasterAdd() {
  switch (rnd(1, 4)) {
    case 1: { // x + a − b + c = d
      const a = rnd(15, 40), b = rnd(5, 30), c = rnd(5, 30), net = a - b + c, x = rnd(20, 60), d = x + net
      const sign = net >= 0 ? `+ ${net}` : `− ${-net}`, solve = net >= 0 ? `${d} − ${net}` : `${d} + ${-net}`
      return { equation: `x + ${a} − ${b} + ${c} = ${d}`, answer: x, hint: `${a} − ${b} + ${c} = ${net}, jadi x ${sign} = ${d}, x = ${solve}.` }
    }
    case 2: { // T − x − a = b
      const T = rnd(120, 220), a = rnd(20, 60), x = rnd(20, 80), b = T - a - x
      return { equation: `${T} − x − ${a} = ${b}`, answer: x, hint: `${T} − ${a} = ${T - a}, jadi ${T - a} − x = ${b}, x = ${T - a} − ${b}.` }
    }
    case 3: { // e + x − a = c (besar)
      const e = rnd(80, 150), a = rnd(20, 70), x = rnd(30, 90), c = e + x - a
      return { equation: `${e} + x − ${a} = ${c}`, answer: x, hint: `${e} − ${a} = ${e - a}, jadi ${e - a} + x = ${c}, x = ${c} − ${e - a}.` }
    }
    default: { // T − x − a − b = c
      const T = rnd(150, 250), a = rnd(20, 50), b = rnd(10, 40), x = rnd(20, 70), c = T - a - b - x
      return { equation: `${T} − x − ${a} − ${b} = ${c}`, answer: x, hint: `${T} − ${a} − ${b} = ${T - a - b}, jadi ${T - a - b} − x = ${c}, x = ${T - a - b} − ${c}.` }
    }
  }
}
function genMasterMul() {
  switch (rnd(1, 4)) {
    case 1: { const a = rnd(2, 6), x = rnd(2, 15), b = rnd(2, 20), c = a * x + b; return { equation: `${a}x + ${b} = ${c}`, answer: x, hint: `Tolak ${b} dahulu (${c} − ${b} = ${a * x}), kemudian bahagi ${a * x} dengan ${a}.` } }
    case 2: { const a = rnd(2, 6), x = rnd(3, 15), b = rnd(2, 20), c = a * x - b; return { equation: `${a}x − ${b} = ${c}`, answer: x, hint: `Tambah ${b} dahulu (${c} + ${b} = ${a * x}), kemudian bahagi ${a * x} dengan ${a}.` } }
    case 3: { const k = rnd(2, 5), q = rnd(2, 12), x = k * q, b = rnd(2, 15), c = q + b; return { equation: `(x ÷ ${k}) + ${b} = ${c}`, answer: x, hint: `Tolak ${b} dahulu (${c} − ${b} = ${q}), kemudian darab ${q} dengan ${k}.` } }
    default: { const k = rnd(2, 5), q = rnd(4, 12), x = k * q, b = rnd(2, q - 1), c = q - b; return { equation: `(x ÷ ${k}) − ${b} = ${c}`, answer: x, hint: `Tambah ${b} dahulu (${c} + ${b} = ${q}), kemudian darab ${q} dengan ${k}.` } }
  }
}

// =============================================================
//  SENARAI LEVEL & MODE
// =============================================================
export const LEVELS = [
  {
    id: 'beginner', name: 'Beginner', emoji: '🌱', desc: 'Asas algebra — satu langkah mudah',
    modes: [
      { id: 'tambahtolak', title: 'Tambah & Tolak', emoji: '➕', subtitle: 'Penambahan dan penolakan', gen: genBeginnerAdd },
      { id: 'darabbahagi', title: 'Darab & Bahagi', emoji: '✖️', subtitle: 'Pendaraban dan pembahagian', gen: genBeginnerMul },
    ],
  },
  {
    id: 'explorer', name: 'Explorer', emoji: '🧭', desc: 'Nombor lebih besar — fikir lebih sikit',
    modes: [
      { id: 'tambahtolak', title: 'Tambah & Tolak', emoji: '➕', subtitle: 'Penambahan dan penolakan', gen: genExplorerAdd },
      { id: 'darabbahagi', title: 'Darab & Bahagi', emoji: '✖️', subtitle: 'Pendaraban dan pembahagian', gen: genExplorerMul },
    ],
  },
  {
    id: 'hero', name: 'Algebra Hero', emoji: '🦸', desc: 'Dua langkah — cabaran sebenar',
    modes: [
      { id: 'tambahtolak', title: 'Tambah & Tolak', emoji: '➕', subtitle: 'Banyak sebutan', gen: genHeroAdd },
      { id: 'darabbahagi', title: 'Darab & Bahagi', emoji: '✖️', subtitle: 'Pendaraban dua langkah', gen: genHeroMul },
    ],
  },
  {
    id: 'masterx', name: 'Master X', emoji: '🏆', desc: 'Persamaan linear — peringkat juara',
    modes: [
      { id: 'tambahtolak', title: 'Tambah & Tolak', emoji: '➕', subtitle: 'Campuran banyak operasi', gen: genMasterAdd },
      { id: 'darabbahagi', title: 'Darab & Bahagi', emoji: '✖️', subtitle: 'Persamaan dua langkah', gen: genMasterMul },
    ],
  },
]

// Mata XP bagi setiap jawapan betul.
export const XP_PER_CORRECT = 20
export const XP_BONUS_NO_HINT = 10

// Bina satu pusingan soalan UNIK (tidak berulang) untuk level + mode terpilih.
export function buildRound(levelIndex, modeIndex) {
  const gen = LEVELS[levelIndex].modes[modeIndex].gen
  const seen = new Set()
  const out = []
  let guard = 0
  while (out.length < QUESTIONS_PER_ROUND && guard < 300) {
    guard++
    const q = gen()
    if (seen.has(q.equation)) continue // elak soalan berulang
    seen.add(q.equation)
    out.push(q)
  }
  return out
}
