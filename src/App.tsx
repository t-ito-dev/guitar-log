import { useState, useEffect } from 'react'
import type { Song, PracticeSession } from './db/database'
import {
  getSongs,
  getPracticeSessions,
  saveSong,
  savePracticeSession,
} from './db/database'
import './App.css'

type Page = 'ホーム' | '記録' | '履歴' | '統計' | '設定'
type RecordMode = 'manual' | 'timer'


function App() {
  const [isDark, setIsDark] = useState(false)
  const [currentPage, setCurrentPage] = useState<Page>('ホーム')
  const [recordMode, setRecordMode] = useState<RecordMode>('manual')
  const [hours, setHours] = useState('')
  const [minutes, setMinutes] = useState('')
  const [seconds, setSeconds] = useState('')
  const [recordMessage, setRecordMessage] = useState('')
  const [songs, setSongs] = useState<Song[]>([])
  const [selectedSongId, setSelectedSongId] = useState('')
  const [showAddSong, setShowAddSong] = useState(false)
  const [newSongTitle, setNewSongTitle] = useState('')
  const [newSongArtist, setNewSongArtist] = useState('')
  const [newSongMemo, setNewSongMemo] = useState('')
  const [practiceSessions, setPracticeSessions] = useState<PracticeSession[]>([])
  const [practiceMemo, setPracticeMemo] = useState('')
  const [completedSession, setCompletedSession] = useState<PracticeSession | null>(null)
  const [timerElapsedSeconds, setTimerElapsedSeconds] = useState(0)
  const [timerBaseSeconds, setTimerBaseSeconds] = useState(0)
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(null)
  const [timerIsRunning, setTimerIsRunning] = useState(false)

  useEffect(() => {
    if (!timerIsRunning || timerStartedAt === null) {
      return
    }

    const intervalId = setInterval(() => {
      const elapsed = Math.floor(
        (Date.now() - timerStartedAt) / 1000
      )

      setTimerElapsedSeconds(timerBaseSeconds + elapsed)
    }, 200)

    return () => clearInterval(intervalId)
  }, [timerIsRunning, timerStartedAt, timerBaseSeconds])

  useEffect(() => {
    const loadData = async () => {
      try {
        // 保存済みの楽曲を取得
        const savedSongs = await getSongs()

        if (savedSongs.length > 0) {
          setSongs(savedSongs)
        } else {
          // 初回起動時のみ初期楽曲を登録
          const initialSong: Song = {
            id: 1,
            title: 'Just the Two of Us',
            artist: 'Grover Washington Jr.',
            memo: '',
          }

          await saveSong(initialSong)
          setSongs([initialSong])
        }

        // 保存済みの練習記録を取得
        const savedSessions = await getPracticeSessions()
        setPracticeSessions(savedSessions)

      } catch (error) {
        console.error('データの読み込みに失敗しました:', error)
      }
    }

    loadData()
  }, [])

  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const practicedDays = [2, 4, 5, 8, 11, 14, 17, 20, 23, 26]

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const toggleTheme = () => {
    setIsDark(!isDark)
  }

  const handleManualRecord = async () => {
    const h = Number(hours || 0)
    const m = Number(minutes || 0)
    const s = Number(seconds || 0)

    // 時間の入力チェック
    if (
      !Number.isInteger(h) ||
      !Number.isInteger(m) ||
      !Number.isInteger(s) ||
      h < 0 ||
      m < 0 || m > 59 ||
      s < 0 || s > 59
    ) {
      setRecordMessage('入力値が正しくありません。')
      return
    }

    const totalSeconds = h * 3600 + m * 60 + s

    if (totalSeconds === 0) {
      setRecordMessage('1秒以上の練習時間を入力してください。')
      return
    }

    // 楽曲の選択チェック
    if (!selectedSongId) {
      setRecordMessage('練習した曲を選択してください。')
      return
    }

    const selectedSong = songs.find(
      (song) => song.id === Number(selectedSongId)
    )

    if (!selectedSong) {
      setRecordMessage('選択した曲が見つかりません。')
      return
    }

    // 練習記録を作成
    const newSession: PracticeSession = {
      id: Date.now(),
      practicedAt: new Date(),
      durationSeconds: totalSeconds,
      songId: selectedSong.id,
      memo: practiceMemo.trim(),
    }

    // 練習記録一覧に追加
    await savePracticeSession(newSession)
    setPracticeSessions((prev) => [...prev, newSession])

    // 完了メッセージ
    setCompletedSession(newSession)
    setRecordMessage('')

    // 入力欄をリセット
    setHours('')
    setMinutes('')
    setSeconds('')
    setPracticeMemo('')
  }

  const handleTimerStart = () => {
    setTimerStartedAt(Date.now())
    setTimerIsRunning(true)
  }

  const handleTimerPause = () => {
    if (timerStartedAt === null) return

    const elapsed = Math.floor(
      (Date.now() - timerStartedAt) / 1000
    )

    setTimerBaseSeconds(timerBaseSeconds + elapsed)
    setTimerElapsedSeconds(timerBaseSeconds + elapsed)
    setTimerIsRunning(false)
    setTimerStartedAt(null)
  }

  const handleTimerResume = () => {
    setTimerStartedAt(Date.now())
    setTimerIsRunning(true)
  }

  const handleTimerReset = () => {
    setTimerElapsedSeconds(0)
    setTimerBaseSeconds(0)
    setTimerStartedAt(null)
    setTimerIsRunning(false)
  }

  const handleTimerFinish = async () => {
    let finalSeconds = timerElapsedSeconds

    if (timerIsRunning && timerStartedAt !== null) {
      finalSeconds = timerBaseSeconds +
        Math.floor((Date.now() - timerStartedAt) / 1000)
    }

    if (finalSeconds === 0) {
      setRecordMessage('1秒以上練習してから終了してください。')
      return
    }

    if (!selectedSongId) {
      setRecordMessage('練習した曲を選択してください。')
      return
    }

    const selectedSong = songs.find(
      (song) => song.id === Number(selectedSongId)
    )

    if (!selectedSong) {
      setRecordMessage('選択した曲が見つかりません。')
      return
    }

    const newSession: PracticeSession = {
      id: Date.now(),
      practicedAt: new Date(),
      durationSeconds: finalSeconds,
      songId: selectedSong.id,
      memo: practiceMemo.trim(),
    }

    await savePracticeSession(newSession)
    setPracticeSessions((prev) => [...prev, newSession])
    setCompletedSession(newSession)
    setRecordMessage('')

    handleTimerReset()
    setPracticeMemo('')
  }

  const handleAddSong = async () => {
    if (!newSongTitle.trim() || !newSongArtist.trim()) {
      return
    }

    const newId = Math.max(0, ...songs.map((song) => song.id)) + 1

    const newSong: Song = {
      id: newId,
      title: newSongTitle.trim(),
      artist: newSongArtist.trim(),
      memo: newSongMemo.trim(),
    }

    await saveSong(newSong)
    setSongs([...songs, newSong])
    setSelectedSongId(String(newId))

    setNewSongTitle('')
    setNewSongArtist('')
    setNewSongMemo('')
    setShowAddSong(false)
  }

  const pages: Page[] = ['ホーム', '記録', '履歴', '統計', '設定']

  return (
    <div className="app" data-theme={isDark ? 'dark' : 'light'}>

      {/* ヘッダー */}
      <header className="app-header">
        <div className="app-logo">Guitar Log</div>

        <button className="theme-button" onClick={toggleTheme}>
          {isDark ? '☀ ライトモード' : '☾ ダークモード'}
        </button>
      </header>

      <div className="app-layout">

        {/* サイドメニュー */}
        <nav className="sidebar">
          {pages.map((page) => (
            <button
              key={page}
              className={`nav-item ${currentPage === page ? 'active' : ''}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        {/* メインコンテンツ */}
        <main className="app-main">

          {currentPage === 'ホーム' && (
            <>
              <div className="home-heading">
                <h1 className="page-title">ホーム</h1>
                <p className="page-description">
                  ギターの練習記録を管理しましょう。
                </p>
              </div>

              <section className="record-section">
                <div>
                  <h2>今日の練習を記録</h2>
                  <p>練習した時間や曲を記録しましょう。</p>
                </div>

                <button
                  className="record-button"
                  onClick={() => setCurrentPage('記録')}
                >
                  ＋ 練習を記録する
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <p className="stat-label">今日の練習時間</p>
                  <p className="stat-value">30<span>分</span></p>
                </div>

                <div className="stat-card">
                  <p className="stat-label">連続練習日数</p>
                  <p className="stat-value">5<span>日</span></p>
                </div>

                <div className="stat-card">
                  <p className="stat-label">今月の練習時間</p>
                  <p className="stat-value">8<span>時間</span></p>
                </div>

                <div className="stat-card">
                  <p className="stat-label">最長連続日数</p>
                  <p className="stat-value">12<span>日</span></p>
                </div>
              </section>

              <section className="calendar-section">
                <div className="calendar-heading">
                  <h2>練習カレンダー</h2>
                  <p>{year}年 {month + 1}月</p>
                </div>

                <div className="calendar-grid">
                  {['日', '月', '火', '水', '木', '金', '土'].map((day) => (
                    <div className="calendar-weekday" key={day}>
                      {day}
                    </div>
                  ))}

                  {calendarDays.map((day, index) => (
                    <div
                      key={index}
                      className={[
                        'calendar-day',
                        day === null ? 'empty' : '',
                        day === today.getDate() ? 'today' : '',
                        day !== null && practicedDays.includes(day) ? 'practiced' : '',
                      ].join(' ')}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="calendar-legend">
                  <span className="legend-color"></span>
                  <span>練習した日</span>
                </div>
              </section>

            </>
          )}

          {currentPage === '記録' && (
            <div className="record-page">
              <div className="home-heading">
                <h1 className="page-title">練習を記録</h1>
                <p className="page-description">
                  今日のギター練習を記録しましょう。
                </p>
              </div>

              <section className="record-form-section">
                <h2>記録方法</h2>

                <div className="record-mode-switch">
                  <button
                    className={recordMode === 'manual' ? 'selected' : ''}
                    onClick={() => setRecordMode('manual')}
                  >
                    手動入力
                  </button>

                  <button
                    className={recordMode === 'timer' ? 'selected' : ''}
                    onClick={() => setRecordMode('timer')}
                  >
                    タイマー
                  </button>
                </div>
              </section>

              <section className="record-form-section">
                <h2>練習時間</h2>

                {recordMode === 'manual' ? (
                  <div className="time-inputs">
                    <div className="time-input-group">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={hours}
                        onChange={(e) => {
                          setHours(e.target.value)
                          setRecordMessage('')
                        }}
                      />
                      <span>時間</span>
                    </div>

                    <div className="time-input-group">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        step="1"
                        placeholder="0"
                        value={minutes}
                        onChange={(e) => {
                          setMinutes(e.target.value)
                          setRecordMessage('')
                        }}
                      />
                      <span>分</span>
                    </div>

                    <div className="time-input-group">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        step="1"
                        placeholder="0"
                        value={seconds}
                        onChange={(e) => {
                          setSeconds(e.target.value)
                          setRecordMessage('')
                        }}
                      />
                      <span>秒</span>
                    </div>
                  </div>
                ) : (
                  <div className="timer-container">
                    <div className="timer-display">
                      {String(Math.floor(timerElapsedSeconds / 3600)).padStart(2, '0')}:
                      {String(Math.floor((timerElapsedSeconds % 3600) / 60)).padStart(2, '0')}:
                      {String(timerElapsedSeconds % 60).padStart(2, '0')}
                    </div>

                    <div className="timer-controls">
                      {!timerIsRunning && timerElapsedSeconds === 0 && (
                        <button
                          className="timer-button timer-start"
                          onClick={handleTimerStart}
                        >
                          開始
                        </button>
                      )}

                      {timerIsRunning && (
                        <button
                          className="timer-button timer-pause"
                          onClick={handleTimerPause}
                        >
                          一時停止
                        </button>
                      )}

                      {!timerIsRunning && timerElapsedSeconds > 0 && (
                        <button
                          className="timer-button timer-start"
                          onClick={handleTimerResume}
                        >
                          再開
                        </button>
                      )}

                      {timerElapsedSeconds > 0 && (
                        <>
                          <button
                            className="timer-button timer-reset"
                            onClick={handleTimerReset}
                          >
                            リセット
                          </button>

                          <button
                            className="timer-button timer-finish"
                            onClick={handleTimerFinish}
                          >
                            終了して記録
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </section>

              <section className="record-form-section">
                <h2>練習した曲</h2>

                <select
                  className="record-input"
                  value={selectedSongId}
                  onChange={(e) => setSelectedSongId(e.target.value)}
                >
                  <option value="" disabled>曲を選択してください</option>

                  {songs.map((song) => (
                    <option key={song.id} value={song.id}>
                      {song.title} - {song.artist}
                    </option>
                  ))}
                </select>

                <button
                  className="add-song-button"
                  onClick={() => setShowAddSong(!showAddSong)}
                >
                  {showAddSong ? '登録フォームを閉じる' : '＋ 新しい曲を登録'}
                </button>

                {showAddSong && (
                  <div className='song-form'>
                    <h3>新しい曲を登録</h3>

                    <label>曲名</label>
                    <input
                      className='record-input'
                      type='text'
                      placeholder='曲名を入力'
                      value={newSongTitle}
                      onChange={(e) => setNewSongTitle(e.target.value)}
                    />

                    <label>アーティスト名</label>
                    <input
                      className="record-input"
                      type="text"
                      placeholder="アーティスト名を入力"
                      value={newSongArtist}
                      onChange={(e) => setNewSongArtist(e.target.value)}
                    />

                    <label>メモ</label>
                    <input
                      className="record-input"
                      type="text"
                      placeholder="曲についてのメモ"
                      value={newSongMemo}
                      onChange={(e) => setNewSongMemo(e.target.value)}
                    />

                    <button
                      className='record-submit-button'
                      onClick={handleAddSong}
                      disabled={!newSongTitle.trim() || !newSongArtist.trim()}
                    >
                      曲を登録する
                    </button>
                  </div>
                )}
              </section>

              <section className="record-form-section">
                <h2>メモ</h2>
                <textarea
                  className="record-textarea"
                  rows={4}
                  placeholder="今日の練習内容や気づいたこと..."
                  value={practiceMemo}
                  onChange={(e) => setPracticeMemo(e.target.value)}
                />
              </section>

              <button
                className="record-submit-button"
                onClick={handleManualRecord}
                disabled={recordMode === 'timer'}
              >
                練習を記録する
              </button>

              {recordMessage && (
                <p>{recordMessage}</p>
              )}

              {/* 記録完了モーダル */}
              {completedSession && (
                <div className="modal-overlay">
                  <div className="completion-modal">
                    <h2>練習記録が完了しました</h2>

                    <div className="completion-icon">✓</div>

                    {(() => {
                      const song = songs.find(
                        (item) => item.id === completedSession.songId
                      )

                      const h = Math.floor(
                        completedSession.durationSeconds / 3600
                      )
                      const m = Math.floor(
                        (completedSession.durationSeconds % 3600) / 60
                      )
                      const s = completedSession.durationSeconds % 60

                      return (
                        <>
                          <h3>{song?.title ?? '不明な曲'}</h3>
                          <p>{song?.artist ?? ''}</p>

                          <div className="completion-details">
                            <p>
                              <strong>練習時間</strong>
                              <span>{h}時間{m}分{s}秒</span>
                            </p>

                            {completedSession.memo && (
                              <p>
                                <strong>メモ</strong>
                                <span>{completedSession.memo}</span>
                              </p>
                            )}
                          </div>
                        </>
                      )
                    })()}

                    <button
                      className="record-submit-button"
                      onClick={() => setCompletedSession(null)}
                    >
                      閉じる
                    </button>
                  </div>
                </div>
              )}



              {practiceSessions.length > 0 && (
                <section className="record-form-section">
                  <h2>今回の練習記録</h2>

                  {practiceSessions.map((session) => {
                    const song = songs.find(
                      (item) => item.id === session.songId
                    )

                    const h = Math.floor(session.durationSeconds / 3600)
                    const m = Math.floor((session.durationSeconds % 3600) / 60)
                    const s = session.durationSeconds % 60

                    return (
                      <div key={session.id} className="session-item">
                        <h3>{song?.title ?? '不明な曲'}</h3>

                        <p>{song?.artist ?? ''}</p>

                        <p>
                          練習時間：{h}時間{m}分{s}秒
                        </p>

                        {session.memo && (
                          <p>メモ：{session.memo}</p>
                        )}

                        <p className="session-date">
                          {session.practicedAt.toLocaleString('ja-JP')}
                        </p>
                      </div>
                    )
                  })}
                </section>
              )}

              {recordMessage && (
                <p>{recordMessage}</p>
              )}
            </div>
          )}


          {currentPage !== 'ホーム' && currentPage !== '記録' && (
            <div className="home-heading">
              <h1 className="page-title">{currentPage}</h1>
              <p className="page-description">
                {currentPage}画面は今後実装します。
              </p>
            </div>
          )}

        </main>
      </div>
    </div>
  )
}

export default App