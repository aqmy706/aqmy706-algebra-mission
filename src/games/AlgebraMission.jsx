import { useState, useEffect } from 'react'
import { LEVELS, XP_PER_CORRECT, XP_BONUS_NO_HINT, QUESTIONS_PER_ROUND, buildRound } from '../data/questions'
import { sfx } from '../utils/sound'
import { submitScore, getBoard } from '../utils/board'
import LeaderboardList from '../components/LeaderboardList'

export default function AlgebraMission({ playerName, setPlayerName }) {
  const [screen, setScreen] = useState('levels') // levels | modes | play | end
  const [levelIndex, setLevelIndex] = useState(0)
  const [modeIndex, setModeIndex] = useState(0)

  const [qIndex, setQIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [xp, setXp] = useState(0)
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('idle')
  const [hintUsed, setHintUsed] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [roundQuestions, setRoundQuestions] = useState([])

  const [startTime, setStartTime] = useState(0)
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [hintsCount, setHintsCount] = useState(0)
  const [result, setResult] = useState(null) // { timeSeconds, accuracyPercent, stars }
  const [lastEntry, setLastEntry] = useState(null)

  const [board, setBoard] = useState([])
  const [boardSource, setBoardSource] = useState('local')

  const level = LEVELS[levelIndex]
  const mode = level.modes[modeIndex]
  const question = roundQuestions[qIndex]
  const totalQ = roundQuestions.length

  async function refreshBoard() {
    const res = await getBoard({ game: 'algebra', period: 'all', limit: 5 })
    setBoard(res.rows)
    setBoardSource(res.source)
  }

  useEffect(() => {
    if (screen === 'levels' || screen === 'end') refreshBoard()
  }, [screen])

  function play(name) {
    sfx[name]()
  }

  function chooseLevel(i) {
    setLevelIndex(i)
    setScreen('modes')
    play('click')
  }

  function startMode(i) {
    setModeIndex(i)
    setRoundQuestions(buildRound(levelIndex, i))
    setQIndex(0)
    setScore(0)
    setXp(0)
    setWrongAttempts(0)
    setHintsCount(0)
    setStartTime(Date.now())
    resetQuestion()
    setScreen('play')
    play('click')
  }

  function resetQuestion() {
    setInput('')
    setStatus('idle')
    setHintUsed(false)
    setShowHint(false)
    setAnswered(false)
  }

  function checkAnswer() {
    if (answered) return
    const trimmed = input.trim()
    if (trimmed === '') return
    const value = Number(trimmed)
    if (Number.isNaN(value)) {
      setStatus('wrong')
      play('wrong')
      return
    }
    if (value === question.answer) {
      const gained = XP_PER_CORRECT + (hintUsed ? 0 : XP_BONUS_NO_HINT)
      setXp((v) => v + gained)
      setScore((v) => v + 1)
      setStatus('correct')
      setAnswered(true)
      play('correct')
    } else {
      setWrongAttempts((v) => v + 1)
      setStatus('wrong')
      setShowHint(true)
      setHintUsed(true)
      if (!hintUsed) setHintsCount((v) => v + 1)
      play('wrong')
    }
  }

  function revealHint() {
    if (!hintUsed) setHintsCount((v) => v + 1)
    setShowHint(true)
    setHintUsed(true)
    play('click')
  }

  async function nextQuestion() {
    if (qIndex + 1 >= totalQ) {
      const timeSeconds = (Date.now() - startTime) / 1000
      const accuracyPercent = Math.round((totalQ / (totalQ + wrongAttempts)) * 100)
      let stars = 1
      if (accuracyPercent >= 90 && hintsCount === 0) stars = 3
      else if (accuracyPercent >= 60) stars = 2
      const entry = {
        playerName: (playerName || '').trim() || 'Tanpa Nama',
        gameType: 'algebra',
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
    resetQuestion()
    play('click')
  }

  function onKeyDown(e) {
    if (e.key !== 'Enter') return
    if (answered) nextQuestion()
    else checkAnswer()
  }

  const progress = totalQ ? Math.round(((qIndex + (answered ? 1 : 0)) / totalQ) * 100) : 0
  const nameOk = (playerName || '').trim().length > 0

  // ---------- SKRIN: Pilih Level ----------
  if (screen === 'levels') {
    return (
      <section className="card fade-in">
        <div className="badge-top">🧮 ALGEBRA MISSION</div>
        <h1 className="title">
          Cari Nilai <span className="title-x">X</span>
        </h1>
        <p className="lead">
          🧠 <strong>x</strong> ialah nombor misteri. Tugas kamu mencari nilai <strong>x</strong>.
        </p>

        <div className="dedication">
          <span className="ded-label">✨ Soalan Abah Khas Untuk ✨</span>
          <span className="ded-names">💜 Haura · Hasna · Imam · Izzan 💜</span>
        </div>

        <div className="name-field">
          <label htmlFor="pname">👤 Nama Kamu</label>
          <input
            id="pname"
            className="name-input"
            type="text"
            placeholder="Tulis nama kamu…"
            value={playerName}
            maxLength={16}
            onChange={(e) => setPlayerName(e.target.value)}
          />
        </div>

        <h2 className="section-label">Pilih Level</h2>
        {!nameOk && <p className="name-hint">✍️ Masukkan nama dahulu untuk mula</p>}
        <div className="level-grid">
          {LEVELS.map((lv, i) => (
            <button key={lv.id} className="level-btn" disabled={!nameOk} onClick={() => chooseLevel(i)}>
              <span className="level-emoji">{lv.emoji}</span>
              <span className="level-info">
                <span className="level-tag">Level {i + 1}</span>
                <span className="level-name">{lv.name}</span>
                <span className="level-desc">{lv.desc}</span>
              </span>
              <span className="level-arrow">→</span>
            </button>
          ))}
        </div>

        <DashboardBoard board={board} source={boardSource} title="🏆 Top 5 Algebra" />
      </section>
    )
  }

  // ---------- SKRIN: Pilih Mode ----------
  if (screen === 'modes') {
    return (
      <section className="card fade-in">
        <div className="play-header">
          <button className="ghost-btn" onClick={() => setScreen('levels')}>← Level</button>
          <span className="level-pill">{level.emoji} {level.name}</span>
          <span style={{ width: 52 }} />
        </div>
        <h1 className="title small">Pilih Mode</h1>
        <p className="lead sub">{level.desc}</p>
        <div className="mode-grid">
          {level.modes.map((m, i) => (
            <button key={m.id} className="mode-btn" onClick={() => startMode(i)}>
              <span className="mode-emoji">{m.emoji}</span>
              <span className="mode-name">Mode {i + 1}</span>
              <span className="mode-title">{m.title}</span>
              <span className="mode-sub">{m.subtitle}</span>
              <span className="mode-count">{QUESTIONS_PER_ROUND} soalan rawak</span>
            </button>
          ))}
        </div>
      </section>
    )
  }

  // ---------- SKRIN: Bermain ----------
  if (screen === 'play') {
    return (
      <section className="card fade-in">
        <div className="play-header">
          <button className="ghost-btn" onClick={() => setScreen('modes')}>← Mode</button>
          <span className="mode-tag">{mode.emoji} {mode.title}</span>
          <span className="level-pill">{level.emoji} {level.name}</span>
        </div>

        <div className="stats-row">
          <div className="stat"><span className="stat-label">Soalan</span><span className="stat-value">{qIndex + 1}/{totalQ}</span></div>
          <div className="stat"><span className="stat-label">Markah</span><span className="stat-value">⭐ {score}</span></div>
          <div className="stat"><span className="stat-label">XP</span><span className="stat-value">⚡ {xp}</span></div>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className={`equation-box ${status}`}>
          <span className="eq-prompt">Cari nilai x:</span>
          <span className="equation">{question.equation}</span>
        </div>

        <div className="answer-row">
          <label className="x-label">x =</label>
          <input
            className="answer-input"
            type="number"
            inputMode="numeric"
            placeholder="?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={answered}
            autoFocus
          />
        </div>

        {status === 'correct' && <div className="feedback correct pop">🎉 <strong>Betul!</strong> Hebat! ⭐</div>}
        {status === 'wrong' && <div className="feedback wrong shake">❌ Belum tepat. Cuba lagi!</div>}
        {showHint && <div className="hint-box">💡 <strong>Hint:</strong> {question.hint}</div>}

        <div className="action-row">
          {!answered ? (
            <>
              <button className="primary-btn" onClick={checkAnswer}>✅ Semak Jawapan</button>
              {!showHint && <button className="ghost-btn big" onClick={revealHint}>💡 Hint</button>}
            </>
          ) : (
            <button className="primary-btn" onClick={nextQuestion}>
              {qIndex + 1 >= totalQ ? '🏁 Tamat Misi' : 'Soalan Seterusnya →'}
            </button>
          )}
        </div>
      </section>
    )
  }

  // ---------- SKRIN: Tamat ----------
  const stars = result?.stars ?? 0
  const rank = lastEntry ? board.findIndex((e) => e.id === lastEntry.id) + 1 : 0
  return (
    <section className="card fade-in end-card">
      <div className="trophy">{stars >= 3 ? '🏆' : '🎖️'}</div>
      <h1 className="title">Misi Tamat!</h1>
      <p className="end-mode">{level.emoji} {level.name} · {mode.emoji} {mode.title}</p>
      <div className="stars-big">{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>

      <div className="end-stats">
        <div className="end-stat"><span className="big-num">{score}/{totalQ}</span><span className="end-label">Markah</span></div>
        <div className="end-stat"><span className="big-num">⏱ {result ? result.timeSeconds.toFixed(1) : '0'}s</span><span className="end-label">Masa</span></div>
        <div className="end-stat"><span className="big-num">{result?.accuracyPercent ?? 0}%</span><span className="end-label">Ketepatan</span></div>
      </div>

      {rank > 0 && <p className="rank-msg">{rank === 1 ? '👑 Kamu #1 Algebra! Siapa berani cabar?' : `🔥 Kamu #${rank} di papan Algebra!`}</p>}

      <DashboardBoard board={board} source={boardSource} highlightId={lastEntry?.id} title="🏆 Top 5 Algebra" />

      <div className="action-row">
        <button className="primary-btn" onClick={() => startMode(modeIndex)}>🔁 Main Lagi</button>
        <button className="ghost-btn big" onClick={() => setScreen('modes')}>🔀 Tukar Mode</button>
        <a className="ghost-btn big" href="/leaderboard/">🏆 Leaderboard</a>
      </div>
    </section>
  )
}

// Papan kecil untuk dashboard (Top 5).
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
