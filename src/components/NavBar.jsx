import { useState } from 'react'
import { isMuted, setMuted } from '../utils/sound'

const LINKS = [
  { key: 'algebra', href: '/', label: '🧮 Algebra Mission' },
  { key: 'izzan', href: '/izzan-math/', label: '🚀 Izzan Math' },
  { key: 'leaderboard', href: '/leaderboard/', label: '🏆 Leaderboard' },
]

export default function NavBar({ page, playerName }) {
  const [muted, setMutedState] = useState(isMuted())

  function toggleSound() {
    const next = !muted
    setMuted(next)
    setMutedState(next)
  }

  return (
    <header className="nav">
      <a className="nav-brand" href="/">
        <span className="nav-logo">🚀</span>
        <span className="nav-brand-text">MATAR Math</span>
      </a>

      <nav className="nav-links">
        {LINKS.map((l) => (
          <a key={l.key} href={l.href} className={`nav-link${page === l.key ? ' active' : ''}`}>
            {l.label}
          </a>
        ))}
      </nav>

      <div className="nav-right">
        {playerName && <span className="nav-player">👤 {playerName}</span>}
        <button className="nav-sound" onClick={toggleSound} title={muted ? 'Bunyi OFF' : 'Bunyi ON'}>
          {muted ? '🔇' : '🔊'}
        </button>
      </div>
    </header>
  )
}
