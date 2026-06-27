import { useState, useEffect } from 'react'
import { LEVELS, XP_PER_CORRECT, XP_BONUS_NO_HINT, QUESTIONS_PER_ROUND, buildRound } from './data/questions'
import { sfx } from './utils/sound'
import { loadBoard, saveScore, rankOf, formatTime, newId } from './utils/leaderboard'
import { fetchScores, postScore } from './utils/api'

// Skrin aplikasi: 'home' -> 'modes' -> 'play' -> 'end'
export default function App() {
  const [screen, setScreen] = useState('home')
  const [levelIndex, setLevelIndex] = useState(0)
  const [modeIndex, setModeIndex] = useState(0)
  const [soundOn, setSoundOn] = useState(true)

  // Keadaan permainan (state sahaja — tiada database).
  const [qIndex, setQIndex] = useState(0)
  const [score, setScore] = useState(0)     // jumlah jawapan betul
  const [xp, setXp] = useState(0)           // mata XP terkumpul
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('idle') // idle | correct | wrong
  const [hintUsed, setHintUsed] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [answered, setAnswered] = useState(false) // sudah jawab betul soalan ini?
  const [roundQuestions, setRoundQuestions] = useState([]) // soalan rawak pusingan semasa

  // Pemain & papan pendahulu (leaderboard).
  const [playerName, setPlayerName] = useState('')
  const [startTime, setStartTime] = useState(0)   // masa mula pusingan (ms)
  const [elapsedSec, setElapsedSec] = useState(0) // masa siap pusingan (saat)
  const [lastEntry, setLastEntry] = useState(null) // rekod terakhir disimpan
  const [board, setBoard] = useState([])           // papan pendahulu semasa
  const [boardSource, setBoardSource] = useState('local') // 'api' (global) | 'local'

  // Muat papan pendahulu: cuba API global dulu, jika gagal guna localStorage.
  async function refreshBoard() {
    try {
      const data = await fetchScores(25)
      setBoard(data)
      setBoardSource('api')
    } catch {
      setBoard(loadBoard())
      setBoardSource('local')
    }
  }

  useEffect(() => {
    refreshBoard()
  }, [])

  const level = LEVELS[levelIndex]
  const mode = level.modes[modeIndex]
  const question = roundQuestions[qIndex]
  const totalQ = roundQuestions.length

  function play(name) {
    if (soundOn) sfx[name]()
  }

  // --- Navigasi skrin ---
  function chooseLevel(index) {
    setLevelIndex(index)
    setScreen('modes')
    play('click')
  }

  function startMode(index) {
    setModeIndex(index)
    setRoundQuestions(buildRound(levelIndex, index)) // jana set soalan rawak baru
    setQIndex(0)
    setScore(0)
    setXp(0)
    setStartTime(Date.now()) // mula kira masa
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

  function goHome() {
    setScreen('home')
    play('click')
    refreshBoard()
  }

  function goModes() {
    setScreen('modes')
    play('click')
  }

  // --- Logik permainan ---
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
      setStatus('wrong')
      setShowHint(true)
      setHintUsed(true)
      play('wrong')
    }
  }

  function revealHint() {
    setShowHint(true)
    setHintUsed(true)
    play('click')
  }

  async function nextQuestion() {
    if (qIndex + 1 >= totalQ) {
      // Pusingan tamat — kira masa & simpan ke papan pendahulu.
      const timeSec = (Date.now() - startTime) / 1000
      const entry = {
        id: newId(),
        name: playerName.trim() || 'Tanpa Nama',
        score,
        total: totalQ,
        xp,
        timeSec,
        levelName: level.name,
        levelEmoji: level.emoji,
        modeTitle: mode.title,
        modeEmoji: mode.emoji,
      }
      saveScore(entry) // sandaran tempatan (sentiasa)
      setElapsedSec(timeSec)
      setScreen('end')
      play('win')

      // Cuba simpan ke API global; jika gagal, kekal guna sandaran tempatan.
      let saved = null
      try {
        saved = await postScore(entry)
      } catch {
        /* luar talian — abaikan */
      }
      setLastEntry(saved || entry)
      await refreshBoard()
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

  const progress = Math.round(((qIndex + (answered ? 1 : 0)) / totalQ) * 100)

  return (
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <button
        className="sound-toggle"
        onClick={() => setSoundOn((v) => !v)}
        title={soundOn ? 'Bunyi: ON' : 'Bunyi: OFF'}
      >
        {soundOn ? '🔊' : '🔇'}
      </button>

      {screen === 'home' && (
        <HomeScreen
          playerName={playerName}
          setPlayerName={setPlayerName}
          onChooseLevel={chooseLevel}
          board={board}
          boardSource={boardSource}
        />
      )}

      {screen === 'modes' && (
        <ModeScreen level={level} onStart={startMode} onHome={goHome} />
      )}

      {screen === 'play' && (
        <PlayScreen
          level={level}
          mode={mode}
          question={question}
          qIndex={qIndex}
          totalQ={totalQ}
          score={score}
          xp={xp}
          input={input}
          setInput={setInput}
          status={status}
          showHint={showHint}
          answered={answered}
          progress={progress}
          onCheck={checkAnswer}
          onHint={revealHint}
          onNext={nextQuestion}
          onBack={goModes}
          onKeyDown={onKeyDown}
        />
      )}

      {screen === 'end' && (
        <EndScreen
          level={level}
          mode={mode}
          score={score}
          totalQ={totalQ}
          xp={xp}
          elapsedSec={elapsedSec}
          lastEntry={lastEntry}
          board={board}
          boardSource={boardSource}
          onReplay={() => startMode(modeIndex)}
          onModes={goModes}
          onHome={goHome}
        />
      )}
    </div>
  )
}

// =============================================================
//  SKRIN UTAMA — Pilih Level
// =============================================================
function HomeScreen({ playerName, setPlayerName, onChooseLevel, board, boardSource }) {
  const nameOk = playerName.trim().length > 0

  return (
    <main className="card fade-in">
      <div className="badge-top">🚀 MISI ALGEBRA</div>
      <h1 className="title">
        Algebra Mission: <span className="title-x">Cari Nilai X</span>
      </h1>
      <p className="lead">
        🧠 <strong>x</strong> ialah nombor misteri. Tugas kamu ialah mencari nilai{' '}
        <strong>x</strong>.
      </p>

      <div className="dedication">
        <span className="ded-label">✨ Soalan Abah Khas Untuk ✨</span>
        <span className="ded-names">💜 Haura · Hasna · Imam · Izzan 💜</span>
        <span className="ded-note">Selamat mencuba anak-anak Abah! 🚀</span>
      </div>

      <div className="name-field">
        <label htmlFor="playerName">👤 Nama Kamu</label>
        <input
          id="playerName"
          className="name-input"
          type="text"
          placeholder="Tulis nama kamu di sini…"
          value={playerName}
          maxLength={16}
          onChange={(e) => setPlayerName(e.target.value)}
        />
      </div>

      <h2 className="section-label">Pilih Level</h2>
      {!nameOk && <p className="name-hint">✍️ Masukkan nama dahulu untuk mula bermain</p>}
      <div className="level-grid">
        {LEVELS.map((lv, i) => (
          <button
            key={lv.id}
            className="level-btn"
            disabled={!nameOk}
            onClick={() => onChooseLevel(i)}
          >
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

      <Leaderboard board={board} source={boardSource} title="🏆 Papan Pendahulu — Top 5" />
    </main>
  )
}

// =============================================================
//  KOMPONEN PAPAN PENDAHULU (boleh guna semula)
// =============================================================
function Leaderboard({ board, highlightId, title, source, limit = 5 }) {
  const top = board.slice(0, limit)
  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="leaderboard">
      <div className="lb-head">
        <h2 className="section-label lb-title">{title}</h2>
        {source && (
          <span className={`lb-source ${source}`}>
            {source === 'api' ? '🌐 Global' : '📴 Peranti ini'}
          </span>
        )}
      </div>
      {top.length === 0 ? (
        <p className="lb-empty">Belum ada rekod. Jadilah juara pertama! 🚀</p>
      ) : (
        <ol className="lb-list">
          {top.map((e, i) => (
            <li
              key={e.id}
              className={`lb-row${e.id === highlightId ? ' me' : ''}`}
            >
              <span className="lb-rank">{medals[i] || i + 1}</span>
              <span className="lb-name">{e.name}</span>
              <span className="lb-level">{e.levelEmoji}</span>
              <span className="lb-time">⏱ {formatTime(e.timeSec)}</span>
              <span className="lb-xp">⚡{e.xp}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

// =============================================================
//  SKRIN PILIH MODE (dalam level terpilih)
// =============================================================
function ModeScreen({ level, onStart, onHome }) {
  return (
    <main className="card fade-in">
      <div className="play-header">
        <button className="ghost-btn" onClick={onHome}>← Level</button>
        <span className="level-pill">{level.emoji} {level.name}</span>
        <span style={{ width: 60 }} />
      </div>

      <h1 className="title small">Pilih Mode Latihan</h1>
      <p className="lead sub">{level.desc}</p>

      <div className="mode-grid">
        {level.modes.map((m, i) => (
          <button key={m.id} className="mode-btn" onClick={() => onStart(i)}>
            <span className="mode-emoji">{m.emoji}</span>
            <span className="mode-name">Mode {i + 1}</span>
            <span className="mode-title">{m.title}</span>
            <span className="mode-sub">{m.subtitle}</span>
            <span className="mode-count">{QUESTIONS_PER_ROUND} soalan rawak</span>
          </button>
        ))}
      </div>
    </main>
  )
}

// =============================================================
//  SKRIN BERMAIN
// =============================================================
function PlayScreen({
  level, mode, question, qIndex, totalQ, score, xp,
  input, setInput, status, showHint, answered, progress,
  onCheck, onHint, onNext, onBack, onKeyDown,
}) {
  return (
    <main className="card fade-in">
      <div className="play-header">
        <button className="ghost-btn" onClick={onBack}>← Mode</button>
        <span className="mode-tag">{mode.emoji} {mode.title}</span>
        <span className="level-pill">{level.emoji} {level.name}</span>
      </div>

      <div className="stats-row">
        <div className="stat">
          <span className="stat-label">Soalan</span>
          <span className="stat-value">{qIndex + 1}/{totalQ}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Markah</span>
          <span className="stat-value">⭐ {score}</span>
        </div>
        <div className="stat">
          <span className="stat-label">XP</span>
          <span className="stat-value">⚡ {xp}</span>
        </div>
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

      {status === 'correct' && (
        <div className="feedback correct pop">
          🎉 <strong>Betul!</strong> Hebat, kamu jumpa nilai x! ⭐
        </div>
      )}
      {status === 'wrong' && (
        <div className="feedback wrong shake">
          ❌ Belum tepat. Cuba lagi!
        </div>
      )}

      {showHint && (
        <div className="hint-box">
          💡 <strong>Hint:</strong> {question.hint}
        </div>
      )}

      <div className="action-row">
        {!answered ? (
          <>
            <button className="primary-btn" onClick={onCheck}>✅ Semak Jawapan</button>
            {!showHint && (
              <button className="ghost-btn big" onClick={onHint}>💡 Hint</button>
            )}
          </>
        ) : (
          <button className="primary-btn" onClick={onNext}>
            {qIndex + 1 >= totalQ ? '🏁 Tamat Misi' : 'Soalan Seterusnya →'}
          </button>
        )}
      </div>
    </main>
  )
}

// =============================================================
//  SKRIN TAMAT
// =============================================================
function EndScreen({ level, mode, score, totalQ, xp, elapsedSec, lastEntry, board, boardSource, onReplay, onModes, onHome }) {
  const perfect = score === totalQ
  const percent = Math.round((score / totalQ) * 100)
  const rank = lastEntry ? rankOf(board, lastEntry.id) : 0

  let message = 'Teruskan berlatih, kamu semakin hebat! 💪'
  if (perfect) message = `SEMPURNA! Kamu betul-betul ${level.name}! 🏆`
  else if (percent >= 60) message = 'Bagus! Sikit lagi untuk jadi juara! 🚀'

  // Mesej kedudukan dalam papan pendahulu.
  let rankMsg = null
  if (rank === 1) rankMsg = '👑 Kamu #1 — Juara baru! Siapa berani cabar?'
  else if (rank >= 2 && rank <= 5) rankMsg = `🔥 Kamu masuk Top 5 di kedudukan #${rank}!`
  else if (rank > 5) rankMsg = `Kedudukan kamu: #${rank}. Cuba lagi untuk masuk Top 5! 💪`

  return (
    <main className="card fade-in end-card">
      <div className="trophy">{perfect ? '🏆' : '🎖️'}</div>
      <h1 className="title">Misi Tamat!</h1>
      <p className="end-mode">{level.emoji} {level.name} · {mode.emoji} {mode.title}</p>

      <div className="end-stats">
        <div className="end-stat">
          <span className="big-num">{score}/{totalQ}</span>
          <span className="end-label">Markah</span>
        </div>
        <div className="end-stat">
          <span className="big-num">⏱ {formatTime(elapsedSec)}</span>
          <span className="end-label">Masa</span>
        </div>
        <div className="end-stat">
          <span className="big-num">⚡ {xp}</span>
          <span className="end-label">Jumlah XP</span>
        </div>
      </div>

      <div className="progress-track end">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>

      {rankMsg && <p className="rank-msg">{rankMsg}</p>}
      <p className="motivation">{message}</p>

      <Leaderboard board={board} source={boardSource} highlightId={lastEntry?.id} title="🏆 Papan Pendahulu — Top 5" />

      <div className="action-row">
        <button className="primary-btn" onClick={onReplay}>🔁 Main Lagi</button>
        <button className="ghost-btn big" onClick={onModes}>🔀 Tukar Mode</button>
        <button className="ghost-btn big" onClick={onHome}>🏠 Tukar Level</button>
      </div>
    </main>
  )
}
