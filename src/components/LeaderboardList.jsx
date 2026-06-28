import { formatTime } from '../utils/leaderboard'

const medals = ['🥇', '🥈', '🥉']

// Senarai papan pendahulu boleh guna semula.
export default function LeaderboardList({ rows, highlightId, showGame = false, showStars = false, emptyText }) {
  if (!rows || rows.length === 0) {
    return <p className="lb-empty">{emptyText || 'Belum ada rekod. Jadilah juara pertama! 🚀'}</p>
  }
  return (
    <ol className="lb-list">
      {rows.map((e, i) => (
        <li key={e.id} className={`lb-row${e.id === highlightId ? ' me' : ''}`}>
          <span className="lb-rank">{medals[i] || e.rank || i + 1}</span>
          <span className="lb-name">{e.playerName}</span>
          {showGame && <span className="lb-game">{e.gameType === 'izzan' ? '🚀' : '🧮'}</span>}
          {showStars && e.stars != null && (
            <span className="lb-stars">{'⭐'.repeat(e.stars) || '–'}</span>
          )}
          <span className="lb-time">⏱ {formatTime(e.timeSeconds)}</span>
          <span className="lb-xp">⚡{e.xp}</span>
        </li>
      ))}
    </ol>
  )
}
