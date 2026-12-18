import { useEffect, useState } from 'react'
import AdminLogin from './AdminLogin.jsx'
import { isAdminLoggedIn, logoutAdmin } from './auth.js'
import Booking from './Booking.jsx'
import Find from './Find.jsx'
import Landing from './Landing.jsx'
import Logo from './Logo.jsx'
import { bakuNow, niceDate } from './logic.js'
import { useExtras } from './extras.js'
import Panel from './Panel.jsx'
import { useScrollProgress } from './Reveal.jsx'
import { useBookings } from './store.js'

const PUBLIC_PAGES = {
  '#/': { label: 'Ana səhifə', Component: Landing, wide: true },
  '#/yazil': { label: 'Növbə götür', Component: Booking, wide: true },
  '#/novbem': { label: 'Növbəm', Component: Find, wide: false },
}

const isAdminRoute = (hash) => hash === '#/admin' || hash === '#/salon'
const normalizeHash = () => {
  const h = location.hash || '#/'
  if (isAdminRoute(h)) return '#/admin'
  return PUBLIC_PAGES[h] ? h : '#/'
}

const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 4.7 + 2) % 98}%`,
  size: `${10 + (i % 4) * 4}px`,
  duration: `${10 + (i % 6) * 2.5}s`,
  delay: `${-(i * 1.4)}s`,
}))

function SnowLayer({ enabled }) {
  if (!enabled) return null
  return (
    <div className="snow-layer" aria-hidden="true">
      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{ left: f.left, fontSize: f.size, animationDuration: f.duration, animationDelay: f.delay }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}

function ThemeIcon({ theme }) {
  if (theme === 'light') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    )
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

export default function App() {
  const [page, setPage] = useState(normalizeHash)
  const [authed, setAuthed] = useState(isAdminLoggedIn)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24)
  const [snow, setSnow] = useState(true)
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('novbe-theme') || 'dark' } catch { return 'dark' }
  })
  const progress = useScrollProgress()
  const store = useBookings()
  const extras = useExtras()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('novbe-theme', theme) } catch {}
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  useEffect(() => {
    const change = () => {
      setPage(normalizeHash())
      setMenuOpen(false)
      scrollTo(0, 0)
    }
    const onScroll = () => setScrolled(window.scrollY > 24)
    addEventListener('hashchange', change)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('hashchange', change)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  const today = bakuNow().date
  const activeTodayCount = store.bookings.filter((b) => b.date === today && b.status === 'booked').length

  if (page === '#/admin') {
    if (!authed) {
      return (
        <>
          <SnowLayer enabled={snow} />
          <AdminLogin onSuccess={() => setAuthed(true)} />
        </>
      )
    }

    return (
      <div className="shell">
        <SnowLayer enabled={snow} />
        <div className={menuOpen ? 'drawer-backdrop open' : 'drawer-backdrop'} onClick={() => setMenuOpen(false)} />

        <aside className={menuOpen ? 'sidebar open' : 'sidebar'} aria-label="Admin menyu">
          <div className="brand">
            <Logo subtitle="Yeni İl İdarəetmə" />
          </div>

          <div className="nav-label">Panel</div>
          <nav>
            <a href="#/admin" aria-current="page">
              <span>Salon paneli</span>
              {activeTodayCount > 0 && <span className="nav-badge">{activeTodayCount}</span>}
            </a>
            <a href="#/"><span>İstifadəçi saytı</span></a>
            <a href="#/yazil"><span>Yeni növbə yaz</span></a>
          </nav>

          <div className="sidebar-festive">
            <strong>✨ Yeni İliniz Mübarək!</strong>
            <p>Bayram günlərində salon cədvəlini rahatlıqla idarə edin.</p>
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={() => { logoutAdmin(); setAuthed(false) }}
          >
            Çıxış et
          </button>
        </aside>

        <div className="workspace">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="menu-btn"
                aria-label="Menyunu aç"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <div className="topbar-title">Salon paneli</div>
                <div className="topbar-sub">Admin idarəetmə və günlük cədvəl</div>
              </div>
            </div>

            <div className="topbar-actions">
              <span className="pill-chip">🎄 {niceDate(today)}</span>
              <button
                type="button"
                className="btn-ghost"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'İşıqlı rejimə keç' : 'Qaranlıq rejimə keç'}
                title={theme === 'dark' ? 'İşıqlı rejim' : 'Qaranlıq rejim'}
              >
                <ThemeIcon theme={theme} />
              </button>
              <button
                type="button"
                className="btn-ghost"
                aria-pressed={snow}
                onClick={() => setSnow((s) => !s)}
              >
                ❄️ {snow ? 'Qar: Açıq' : 'Qar: Bağlı'}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => { logoutAdmin(); setAuthed(false) }}
              >
                Çıxış
              </button>
            </div>
          </header>

          <main className="content">
            <Panel store={store} extras={extras} />
          </main>
        </div>
      </div>
    )
  }

  const activeInfo = PUBLIC_PAGES[page]
  const Page = activeInfo.Component

  return (
    <div className="site-wrap">
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <SnowLayer enabled={snow} />

      <header className={scrolled ? 'site-header scrolled' : 'site-header'}>
        <div className="site-bar">
          <a href="#/" className="site-brand">
            <Logo />
          </a>

          <nav className={menuOpen ? 'site-nav open' : 'site-nav'} aria-label="Sayt naviqasiyası">
            {Object.entries(PUBLIC_PAGES).map(([hash, item]) => (
              <a key={hash} href={hash} aria-current={hash === page ? 'page' : undefined}>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'İşıqlı rejimə keç' : 'Qaranlıq rejimə keç'}
              title={theme === 'dark' ? 'İşıqlı rejim' : 'Qaranlıq rejim'}
            >
              <ThemeIcon theme={theme} />
            </button>
            <button
              type="button"
              className="btn-ghost snow-btn"
              aria-pressed={snow}
              onClick={() => setSnow((s) => !s)}
              title="Qar effektini aç/bağla"
            >
              ❄️
            </button>
            <a href="#/yazil" className="btn-ghost nav-cta-link">
              <span>Növbə götür</span>
              <span className="arrow-nudge" aria-hidden="true">↗</span>
            </a>
            <a href="#/admin" className="btn-nav-pill">
              <span className="live-dot" aria-hidden="true" />
              <span>{authed ? 'Admin panel' : 'Admin girişi'}</span>
            </a>
            <button
              type="button"
              className="site-menu-toggle"
              aria-label="Menyunu aç"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <main className={activeInfo.wide ? 'content' : 'content content-narrow'}>
        <Page store={store} extras={extras} />
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <a href="#/" className="site-brand" style={{ marginBottom: '12px', display: 'inline-flex' }}>
              <Logo />
            </a>
            <p className="muted" style={{ margin: 0, fontSize: '13.5px', maxWidth: '300px' }}>
              Bakı üzrə gözəllik salonları və bərbərlər üçün müasir, zəngsiz onlayn növbə platforması.
            </p>
          </div>

          <div className="footer-col">
            <h4>Platforma</h4>
            <ul>
              <li><a href="#/">Ana səhifə</a></li>
              <li><a href="#/yazil">Onlayn yazıl</a></li>
              <li><a href="#/novbem">Növbəmi tap</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Xidmətlər</h4>
            <ul>
              <li><a href="#/yazil">Saç kəsimi və düzüm</a></li>
              <li><a href="#/yazil">Saqqal baxımı</a></li>
              <li><a href="#/yazil">Manikür və qaş</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>İdarəetmə</h4>
            <ul>
              <li><a href="#/admin">Admin girişi</a></li>
              <li><a href="#/admin">Salon paneli</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 NovbeSİZ • Yeni İl Buraxılışı. Bütün hüquqlar qorunur.</span>
          <span>Statik demo versiya (məlumatlar brauzerdə saxlanılır)</span>
        </div>
      </footer>
    </div>
  )
}
