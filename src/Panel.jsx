import { useState } from 'react'
import { SALONS } from './data.js'
import { addDays, bakuNow, freeSlots, niceDate, toText } from './logic.js'
import { STATUS } from './Ticket.jsx'

const FILTERS = [
  ['all', 'Hamısı'],
  ['booked', 'Gözləyir'],
  ['done', 'Gəldi'],
  ['noshow', 'Gəlmədi'],
  ['cancelled', 'Ləğv'],
]

export default function Panel({ store, extras }) {
  const [salonId, setSalonId] = useState(SALONS[0].id)
  const [date, setDate] = useState(bakuNow().date)
  const [statusFilter, setStatusFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  const salon = SALONS.find((s) => s.id === salonId)
  const dayList = store.bookings
    .filter((b) => b.salonId === salonId && b.date === date)
    .sort((a, b) => a.start - b.start)

  const bookedCount = dayList.filter((b) => b.status === 'booked').length
  const doneCount = dayList.filter((b) => b.status === 'done').length
  const missedCount = dayList.filter((b) => b.status === 'noshow' || b.status === 'cancelled').length
  const earned = dayList.filter((b) => b.status === 'done').reduce((sum, b) => sum + b.price, 0)
  const expected = dayList.filter((b) => b.status === 'booked').reduce((sum, b) => sum + b.price, 0)

  const q = query.trim().toLowerCase()
  const filtered = dayList.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false
    if (!q) return true
    return (
      b.name.toLowerCase().includes(q) ||
      (b.phone && b.phone.toLowerCase().includes(q)) ||
      b.code.toLowerCase().includes(q)
    )
  })

  const attempt = (fn) => {
    setError('')
    try {
      fn()
      return true
    } catch (e) {
      setError(e.message)
      return false
    }
  }

  function mark(b, status) {
    if (status === 'cancelled' && !confirm(`${b.name} üçün növbəni ləğv edək?`)) return
    attempt(() => store.setStatus(b.code, status))
  }

  function exportCsv() {
    const header = ['Kod', 'Tarix', 'Saat', 'Müştəri', 'Telefon', 'Xidmət', 'Qiymət', 'Usta', 'Status']
    const rows = dayList.map((b) => [
      b.code,
      b.date,
      `${toText(b.start)}-${toText(b.end)}`,
      b.name,
      b.phone || '',
      b.service,
      `${b.price} AZN`,
      salon.masters.find((m) => m.id === b.masterId)?.name || '',
      STATUS[b.status],
    ])
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `novbe-${salon.id}-${date}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const ratingInfo = extras ? extras.ratingFor(salon, salon.rating, salon.reviews) : { avg: salon.rating, count: salon.reviews }
  const salonReviews = extras ? extras.reviews.filter((r) => r.salonId === salonId).slice(0, 3) : []

  return (
    <>
      <div className="hero-banner">
        <div>
          <span className="hero-kicker">✨ Yeni İl İdarəetmə Paneli</span>
          <h1>{salon.name}</h1>
          <p>{niceDate(date)} tarixi üçün ümumi baxış • İş saatı: {salon.open} – {salon.close}</p>
        </div>
        <div className="row">
          <button type="button" className="btn-ghost" onClick={exportCsv} disabled={!dayList.length}>
            📥 CSV yüklə
          </button>
          <select
            aria-label="Salon seçimi"
            value={salonId}
            onChange={(e) => setSalonId(+e.target.value)}
            style={{ fontWeight: 600 }}
          >
            {SALONS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Gözləyən növbə</span>
            <span className="kpi-icon gold" aria-hidden="true">⏳</span>
          </div>
          <div className="kpi-val">{bookedCount}</div>
          <div className="kpi-sub">Bu gün aktiv</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Tamamlanan</span>
            <span className="kpi-icon" aria-hidden="true">✓</span>
          </div>
          <div className="kpi-val">{doneCount}</div>
          <div className="kpi-sub">Xidmət göstərilib</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Günlük gəlir</span>
            <span className="kpi-icon gold" aria-hidden="true">₼</span>
          </div>
          <div className="kpi-val">{earned} ₼</div>
          <div className="kpi-sub">Gözlənilən: +{expected} ₼</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Reytinq / Rəylər</span>
            <span className="kpi-icon" aria-hidden="true">★</span>
          </div>
          <div className="kpi-val">{ratingInfo.avg} ★</div>
          <div className="kpi-sub">{ratingInfo.count} müştəri rəyi • {missedCount} ləğv</div>
        </div>
      </div>

      <div className="masters-strip">
        {salon.masters.map((m) => {
          const mList = dayList.filter((b) => b.masterId === m.id && b.status !== 'cancelled')
          const mEarned = mList.filter((b) => b.status === 'done').reduce((s, b) => s + b.price, 0)
          return (
            <div key={m.id} className="master-stat">
              <span className="master-dot">{m.name.slice(0, 2).toUpperCase()}</span>
              <div>
                <strong>{m.name}</strong>
                <div className="muted" style={{ fontSize: '12px' }}>{mList.length} növbə • {mEarned} ₼</div>
              </div>
            </div>
          )
        })}
      </div>

      {error && <p className="err" role="alert">{error}</p>}

      <div className="admin-grid">
        <section className="card">
          <div className="toolbar">
            <div className="row">
              <button type="button" aria-label="Əvvəlki gün" onClick={() => setDate(addDays(date, -1))}>&larr;</button>
              <input type="date" aria-label="Tarix" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
              <button type="button" aria-label="Növbəti gün" onClick={() => setDate(addDays(date, 1))}>&rarr;</button>
              <button type="button" onClick={() => setDate(bakuNow().date)}>Bu gün</button>
            </div>
            <input
              type="search"
              aria-label="Müştəri və ya kod axtar"
              placeholder="Ad, telefon və ya kod..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ minWidth: '210px', flex: '1 1 210px', maxWidth: '280px' }}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Status filtri">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="filter-pill"
                aria-pressed={statusFilter === key}
                onClick={() => setStatusFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {!filtered.length && (
            <div className="empty-state">
              <strong>Növbə tapılmadı</strong>
              <p className="muted" style={{ margin: '4px 0 0' }}>
                {dayList.length ? 'Seçilmiş filtrə uyğun nəticə yoxdur.' : 'Bu gün üçün hələ növbə yazılmayıb.'}
              </p>
            </div>
          )}

          {filtered.map((b) => {
            const masterName = salon.masters.find((m) => m.id === b.masterId)?.name
            return (
              <div key={b.code} className={b.status === 'booked' ? 'item' : 'item closed'}>
                <div className="time-pill">
                  <span>{toText(b.start)}</span>
                  <small>{toText(b.end)}</small>
                </div>

                <div className="item-meta">
                  <div className="row" style={{ gap: '8px' }}>
                    <strong>{b.name}</strong>
                    <span className={`badge badge-${b.status}`}>{STATUS[b.status]}</span>
                    <span className="muted" style={{ fontSize: '12px' }}>#{b.code}</span>
                  </div>
                  <div className="item-details">
                    {b.service} ({b.price} ₼) • {masterName}
                    {b.phone && <> • <a href={`tel:${b.phone}`}>{b.phone}</a></>}
                  </div>
                </div>

                {b.status === 'booked' && (
                  <div className="row">
                    <button type="button" className="btn-sm btn-success" onClick={() => mark(b, 'done')}>Gəldi</button>
                    <button type="button" className="btn-sm" onClick={() => mark(b, 'noshow')}>Gəlmədi</button>
                    <button type="button" className="btn-sm btn-danger" onClick={() => mark(b, 'cancelled')}>Ləğv</button>
                  </div>
                )}
              </div>
            )
          })}
        </section>

        <div style={{ display: 'grid', gap: '18px' }}>
          <AddForm key={salonId} salon={salon} date={date} store={store} attempt={attempt} />
          {salonReviews.length > 0 && (
            <section className="card">
              <h2>Son müştəri rəyləri</h2>
              <div style={{ display: 'grid', gap: '10px' }}>
                {salonReviews.map((r) => (
                  <div key={r.id} style={{ paddingBottom: '10px', borderBottom: '1px dashed var(--line)' }}>
                    <div className="row" style={{ justifyContent: 'space-between', fontSize: '13px' }}>
                      <strong>{r.author}</strong>
                      <span style={{ color: 'var(--accent)' }}>{'★'.repeat(r.rating)}</span>
                    </div>
                    <p className="muted" style={{ margin: '4px 0 0', fontSize: '13px' }}>{r.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}

// Zəng edən və ya qapıdan gələn müştəri üçün
function AddForm({ salon, date, store, attempt }) {
  const [serviceId, setServiceId] = useState(salon.services[0].id)
  const [masterId, setMasterId] = useState(0)
  const service = salon.services.find((s) => s.id === serviceId)
  const slots = freeSlots(store.bookings, salon, service, date, masterId)

  function submit(e) {
    e.preventDefault()
    const form = e.target
    const f = new FormData(form)
    const ok = attempt(() =>
      store.book({
        salon,
        service,
        masterId,
        date,
        start: +f.get('start'),
        name: f.get('name'),
        phone: f.get('phone'),
        bySalon: true,
      })
    )
    if (ok) form.elements.name.value = form.elements.phone.value = ''
  }

  return (
    <section className="card sticky-card">
      <h2>+ Tez növbə əlavə et</h2>
      <p className="muted" style={{ marginTop: '-6px', marginBottom: '14px', fontSize: '13.5px' }}>
        Zəng və ya qapıdan gələn müştərilər üçün ({niceDate(date)})
      </p>
      <form onSubmit={submit}>
        <label>
          Xidmət
          <select value={serviceId} onChange={(e) => setServiceId(+e.target.value)}>
            {salon.services.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.minutes} dəq • {s.price} ₼)</option>
            ))}
          </select>
        </label>
        <label>
          Usta
          <select value={masterId} onChange={(e) => setMasterId(+e.target.value)}>
            <option value="0">Fərqi yoxdur</option>
            {salon.masters.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label>
          Saat ({slots.length} boş vaxt)
          <select name="start" disabled={!slots.length}>
            {slots.length
              ? slots.map((s) => <option key={s.start} value={s.start}>{toText(s.start)}</option>)
              : <option>Boş vaxt yoxdur</option>}
          </select>
        </label>
        <label>Müştəri adı<input name="name" maxLength="60" placeholder="Məs: Aysel Məmmədova" required /></label>
        <label>Telefon (istəyə görə)<input name="phone" type="tel" placeholder="050 123 45 67" /></label>
        <button className="main" disabled={!slots.length}>Növbəni əlavə et</button>
      </form>
    </section>
  )
}
