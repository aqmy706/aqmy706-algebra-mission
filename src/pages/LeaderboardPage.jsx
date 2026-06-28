import { useState, useEffect } from 'react'
import LeaderboardList from '../components/LeaderboardList'
import { getBoard } from '../utils/board'

const GAMES = [
  ['all', 'Semua Game'],
  ['algebra', '🧮 Algebra'],
  ['izzan', '🚀 Izzan'],
]
const PERIODS = [
  ['today', 'Hari Ini'],
  ['week', 'Minggu Ini'],
  ['all', 'Semua Masa'],
]

export default function LeaderboardPage() {
  const [game, setGame] = useState('all')
  const [period, setPeriod] = useState('all')
  const [rows, setRows] = useState([])
  const [source, setSource] = useState('local')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    getBoard({ game, period, limit: 50 }).then((res) => {
      if (!active) return
      setRows(res.rows)
      setSource(res.source)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [game, period])

  return (
    <section className="card wide fade-in">
      <div className="lb-head">
        <h1 className="title small">🏆 Papan Pendahulu</h1>
        <span className={`lb-source ${source}`}>
          {source === 'api' ? '🌐 Global' : '📴 Peranti ini'}
        </span>
      </div>

      <div className="filters">
        <div className="filter-row">
          <span className="filter-label">Game</span>
          <div className="chips">
            {GAMES.map(([v, l]) => (
              <button key={v} className={`chip${game === v ? ' on' : ''}`} onClick={() => setGame(v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-row">
          <span className="filter-label">Masa</span>
          <div className="chips">
            {PERIODS.map(([v, l]) => (
              <button key={v} className={`chip${period === v ? ' on' : ''}`} onClick={() => setPeriod(v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <p className="lb-empty">Memuatkan…</p>
      ) : (
        <LeaderboardList rows={rows} showGame={game === 'all'} showStars />
      )}

      <p className="lb-foot">Markah paling banyak & masa terpantas = rank tertinggi. Cabar mereka! 💪</p>
    </section>
  )
}
