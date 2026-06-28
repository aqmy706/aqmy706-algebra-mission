import { useState, useEffect } from 'react'
import { IZZAN_LEVELS, IZZAN_QUESTIONS_PER_ROUND, buildIzzanRound } from '../data/izzanData'
import { sfx } from '../utils/sound'
import { submitScore, getBoard } from '../utils/board'
import LeaderboardList from '../components/LeaderboardList'

const XP_PER_CORRECT = 15

export default function IzzanMath({ playerName, setPlayerName }) {
  const [screen, setScreen] = useState('levels') // levels | play | end
  const [levelIndex, setLevelIndex] = useState(0)
  const [round, setRound] = useState([])
  const [qIndex, setQIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [xp, setXp] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [startTime, setStartTime] = useState(0)
  const [result, setResult] = useState(null)
  const [lastEntry, setLastEntry] = useState(null)
  const [board, setBoard] = useState([])
  const [boardSource, setBoardSource] = useState('local')

  const level = IZZAN_LEVELS[levelIndex]
  const question = round[qIndex]
  const totalQ = round.length

  async function refreshBoard() {
    const res = await getBoard({ game: 'izzan', period: 'all', limit: 5 })
    setBoard(res.rows)
    setBoardSource(res.source)
  }

  useEffect(() => {
    if (screen === 'levels' || screen === 'end') refreshBoard()
  }, [screen])

  const play = (n) => sfx[n]()
  const nameOk = (playerName || '').trim().length > 0

  function startLevel(i) {
    setLevelIndex(i)
    setRound(buildIzzanRound(i))
    setQIndex(0)
    setScore(0)
    setXp(0)
    setSelected(null)
    setAnswered(false)
    setStartTime(Date.now())
    setScreen('play')
    play('click')
  }

  function pick(opt) {
    if (answered) return
    setSelected(opt)
    setAnswered(true)
    if (opt === question.answer) {
      setScore((v) => v + 1)
      setXp((v) => v + XP_PER_CORRECT)
      play('correct')
    } else {
      play('wrong')
    }
  }

  async function next() {
    if (qIndex + 1 >= totalQ) {
      const timeSeconds = (Date.now() - startTime) / 1000
      const accuracyPercent = Math.round((score / totalQ) * 100)
      let stars = 1
      if (accuracyPercent >= 90) stars = 3
      else if (accuracyPercent >= 60) stars = 2
      const entry = {
        playerName: (playerName || '').trim() || 'Tanpa Nama',
        gameType: 'izzan',
        level: level.name,
        score,
        total: totalQ,
        xp,
        stars,
        timeSeconds,
        accuracyPercent,
      }
      setResult({ timeSeconds, accuracyPercent, stars })
      setScreen('end')
      play('win')
      const { record } = await submitScore(entry)
      setLastEntry(record)
      refreshBoard()
      return
    }
    setQIndex((i) => i + 1)
    setSelected(null)
    setAnswered(false)
    play('click')
  }

  const progress = totalQ ? Math.round(((qIndex + (answered ? 1 : 0)) / totalQ) * 100) : 0

  // ---------- Pilih Aras ----------
  if (screen === 'levels') {
    return (
      <section className="card fade-in izzan">
        <div className="badge-top izzan-badge">🚀 IZZAN MATH ADVENTURE</div>
        <h1 className="title">
          Pengembaraan <span className="title-x">Angkasa</span>
        </h1>
        <p className="lead">🌌 Jawab soalan matematik, kumpul bintang & terbang ke galaksi!</p>

        <div className="name-field">
          <label htmlFor="iname">👤 Nama Kamu</label>
          <input
            id="iname"
            className="name-input"
            type="text"
            placeholder="Tulis nama kamu…"
            value={playerName}
            maxLength={16}
            onChange={(e) => setPlayerName(e.target.value)}
          />
        </div>

        <h2 className="section-label">Pilih Destinasi</h2>
        {!nameOk && <p className="name-hint">✍️ Masukkan nama dahulu untuk mula</p>}
        <div className="level-grid">
          {IZZAN_LEVELS.map((lv, i) => (
            <button key={lv.id} className="level-btn" disabled={!nameOk} onClick={() => startLevel(i)}>
              <span className="level-emoji">{lv.emoji}</span>
              <span className="level-info">
                <span className="level-tag">Aras {i + 1}</span>
                <span className="level-name">{lv.name}</span>
                <span className="level-desc">{lv.desc}</span>
              </span>
              <span className="level-arrow">🚀</span>
            </button>
          ))}
        </div>

        <DashboardBoard board={board} source={boardSource} title="🏆 Top 5 Izzan Math" />
      </section>
    )
  }

  // ---------- Bermain ----------
  if (screen === 'play') {
    return (
      <section className="card fade-in izzan">
        <div className="play-header">
          <button className="ghost-btn" onClick={() => setScreen('levels')}>← Keluar</button>
          <span className="level-pill">{level.emoji} {level.name}</span>
          <span style={{ width: 52 }} />
        </div>

        <div className="stats-row">
          <div className="stat"><span className="stat-label">Soalan</span><span className="stat-value">{qIndex + 1}/{totalQ}</span></div>
          <div className="stat"><span className="stat-label">Betul</span><span className="stat-value">✅ {score}</span></div>
          <div className="stat"><span className="stat-label">XP</span><span className="stat-value">⚡ {xp}</span></div>
        </div>

        <div className="progress-track">
          <div className="progress-fill izzan-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="equation-box izzan-q">
          <span className="eq-prompt">Berapakah?</span>
          <span className="equation">{question.text}</span>
        </div>

        <div className="options-grid">
          {question.options.map((opt) => {
            let cls = 'option-btn'
            if (answered) {
              if (opt === question.answer) cls += ' right'
              else if (opt === selected) cls += ' wrong'
              else cls += ' dim'
            }
            return (
              <button key={opt} className={cls} onClick={() => pick(opt)} disabled={answered}>
                {opt}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className={`feedback ${selected === question.answer ? 'correct pop' : 'wrong'}`}>
            {selected === question.answer ? '🎉 Tepat sekali!' : `❌ Jawapan betul: ${question.answer}`}
          </div>
        )}

        {answered && (
          <div className="action-row">
            <button className="primary-btn" onClick={next}>
              {qIndex + 1 >= totalQ ? '🏁 Tamat' : 'Seterusnya →'}
            </button>
          </div>
        )}
      </section>
    )
  }

  // ---------- Tamat ----------
  const stars = result?.stars ?? 0
  const rank = lastEntry ? board.findIndex((e) => e.id === lastEntry.id) + 1 : 0
  return (
    <section className="card fade-in end-card izzan">
      <div className="trophy">{stars >= 3 ? '🏆' : '🚀'}</div>
      <h1 className="title">Misi Angkasa Tamat!</h1>
      <p className="end-mode">{level.emoji} {level.name}</p>
      <div className="stars-big">{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>

      <div className="end-stats">
        <div className="end-stat"><span className="big-num">{score}/{totalQ}</span><span className="end-label">Betul</span></div>
        <div className="end-stat"><span className="big-num">⏱ {result ? result.timeSeconds.toFixed(1) : '0'}s</span><span className="end-label">Masa</span></div>
        <div className="end-stat"><span className="big-num">{result?.accuracyPercent ?? 0}%</span><span className="end-label">Ketepatan</span></div>
      </div>

      {rank > 0 && <p className="rank-msg">{rank === 1 ? '👑 Kamu #1 Izzan Math!' : `🔥 Kamu #${rank} di papan Izzan!`}</p>}

      <DashboardBoard board={board} source={boardSource} highlightId={lastEntry?.id} title="🏆 Top 5 Izzan Math" />

      <div className="action-row">
        <button className="primary-btn" onClick={() => startLevel(levelIndex)}>🔁 Main Lagi</button>
        <button className="ghost-btn big" onClick={() => setScreen('levels')}>🌍 Tukar Destinasi</button>
        <a className="ghost-btn big" href="/leaderboard/">🏆 Leaderboard</a>
      </div>
    </section>
  )
}

function DashboardBoard({ board, source, highlightId, title }) {
  return (
    <div className="leaderboard">
      <div className="lb-head">
        <h2 className="section-label lb-title">{title}</h2>
        <span className={`lb-source ${source}`}>{source === 'api' ? '🌐 Global' : '📴 Peranti ini'}</span>
      </div>
      <LeaderboardList rows={board} highlightId={highlightId} showStars />
    </div>
  )
}
