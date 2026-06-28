// =============================================================
//  Sound effect ringkas guna Web Audio API — tiada fail audio.
//  Boleh dimatikan dengan toggle (lihat App.jsx).
// =============================================================

let ctx = null
function getCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

// Bunyi boleh dimatikan (disimpan dalam localStorage).
export function isMuted() {
  try {
    return localStorage.getItem('algebra_muted') === '1'
  } catch {
    return false
  }
}
export function setMuted(m) {
  try {
    localStorage.setItem('algebra_muted', m ? '1' : '0')
  } catch {
    /* abaikan */
  }
}

// Mainkan satu nada ringkas.
function tone(freq, start, duration, type = 'sine', gain = 0.15) {
  if (isMuted()) return
  const ac = getCtx()
  if (!ac) return
  const osc = ac.createOscillator()
  const vol = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  osc.connect(vol)
  vol.connect(ac.destination)
  const t = ac.currentTime + start
  vol.gain.setValueAtTime(0.0001, t)
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.02)
  vol.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export const sfx = {
  correct() {
    // Naik nada — ceria.
    tone(523, 0, 0.12, 'triangle')
    tone(659, 0.1, 0.12, 'triangle')
    tone(784, 0.2, 0.18, 'triangle')
  },
  wrong() {
    // Turun nada — lembut, tidak menakutkan.
    tone(311, 0, 0.18, 'sawtooth', 0.1)
    tone(247, 0.12, 0.22, 'sawtooth', 0.1)
  },
  win() {
    // Fanfare tamat.
    tone(523, 0, 0.15, 'triangle')
    tone(659, 0.15, 0.15, 'triangle')
    tone(784, 0.3, 0.15, 'triangle')
    tone(1047, 0.45, 0.3, 'triangle')
  },
  click() {
    tone(440, 0, 0.06, 'square', 0.08)
  },
}
