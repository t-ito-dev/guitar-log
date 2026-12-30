import { useState } from 'react'
import './App.css'

type Page = 'ホーム' | '記録' | '履歴' | '統計' | '設定'
type RecordMode = 'manual'|'timer'
type Song = {
  id: number
  title: string
  artist: string
  memo: string
}

function App() {
  const [isDark, setIsDark] = useState(false)
  const [currentPage, setCurrentPage] = useState<Page>('ホーム')
  const [recordMode, setRecordMode] = useState<RecordMode>('manual')
  const [hours, setHours] = useState('')
  const [minutes, setMinutes] = useState('')
  const [seconds, setSeconds] = useState('')
  const [recordMessage, setRecordMessage] = useState('')
  const [songs,setSongs] = useState<Song[]>([
    {
      id: 1,
      title: 'Just the Two of Us',
      artist: 'Grover Washington Jr.',
      memo: '',
    },
  ])
  const [selectedSongId,setSelectedSongId] = useState('')
  const [showAddSong,setShowAddSong] = useState(false)
  const [newSongTitle, setNewSongTitle] = useState('')
  const [newSongArtist, setNewSongArtist] = useState('')
  const [newSongMemo, setNewSongMemo] = useState('')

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

  const handleManualRecord = () => {
    const h = Number(hours || 0)
    const m = Number(minutes || 0)
    const s = Number(seconds || 0)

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

    setRecordMessage(
      `${h}時間${m}分${s}秒（合計${totalSeconds}秒）を入力しました。`
    )

    // 入力欄をリセット
    setHours('')
    setMinutes('')
    setSeconds('')
  }

  const handleAddSong = () => {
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

    setSongs([...songs,newSong])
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
                  <div className="timer-display">00:00:00</div>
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
                    placeholder="アーティスト名を入力"
                    value={newSongMemo}
                    onChange={(e) => setNewSongArtist(e.target.value)}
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