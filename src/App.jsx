import { useState } from 'react'
import NavBar from './components/NavBar'
import AlgebraMission from './games/AlgebraMission'
import IzzanMath from './games/IzzanMath'
import LeaderboardPage from './pages/LeaderboardPage'
import { getPlayerName, setPlayerName as persistName } from './utils/player'

// `page` ditentukan oleh laluan URL (lihat main.jsx): algebra | izzan | leaderboard
export default function App({ page }) {
  const [name, setName] = useState(getPlayerName())

  function updateName(n) {
    setName(n)
    persistName(n)
  }

  return (
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <NavBar page={page} playerName={name} />

      <main className="page">
        {page === 'algebra' && <AlgebraMission playerName={name} setPlayerName={updateName} />}
        {page === 'izzan' && <IzzanMath playerName={name} setPlayerName={updateName} />}
        {page === 'leaderboard' && <LeaderboardPage />}
      </main>
    </div>
  )
}
