// =============================================================
//  Lapisan gabungan: cuba API global dulu, fallback localStorage.
// =============================================================
import { fetchScores, postScore } from './api'
import { saveLocal, loadLocal } from './leaderboard'

// Dapatkan papan: { rows, source: 'api' | 'local' }
export async function getBoard(opts = {}) {
  try {
    const rows = await fetchScores(opts)
    return { rows, source: 'api' }
  } catch {
    return { rows: loadLocal(opts), source: 'local' }
  }
}

// Hantar skor: simpan tempatan (sandaran) + cuba API.
// Pulangkan { record, source }.
export async function submitScore(entry) {
  const local = saveLocal(entry)
  try {
    const record = await postScore(entry)
    return { record, source: 'api' }
  } catch {
    return { record: local, source: 'local' }
  }
}
