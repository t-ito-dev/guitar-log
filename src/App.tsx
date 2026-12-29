import { useState } from 'react'
import './App.css'

type Page = 'ホーム' | '記録' | '履歴' | '統計' | '設定'

function App() {
  const [isDark, setIsDark] = useState(false)
  const [currentPage, setCurrentPage] = useState<Page>('ホーム')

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

          {currentPage !== 'ホーム' && (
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