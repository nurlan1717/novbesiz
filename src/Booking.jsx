import { useState } from 'react'
import { SALONS } from './data.js'
import { addDays, bakuNow, DAYS_AHEAD, freeSlots, niceDate, toText, weekday } from './logic.js'
import Ticket from './Ticket.jsx'

function Option({ on, onClick, title, note, right }) {
  return (
    <button type="button" className="opt" aria-pressed={on} onClick={onClick}>
      <span>
        <strong>{title}</strong>
        <small>{note}</small>
      </span>
      <span className="opt-price">{right}</span>
    </button>
  )
}

const PROMOS = { YENIIL2027: 15, BAYRAM10: 10 }

export default function Booking({ store, extras }) {
  const [pick, setPick] = useState({ masterId: 0, date: bakuNow().date })
  const [promo, setPromo] = useState('')
  const [error, setError] = useState('')
  const [code, setCode] = useState(null)
  const { salon, service, masterId, date, start } = pick
  const choose = (change) => { setError(''); setPick({ ...pick, start: null, ...change }) }

  const promoKey = promo.trim().toUpperCase()
  const discountPct = PROMOS[promoKey] || 0
  const finalPrice = service
    ? (discountPct ? +(service.price * (1 - discountPct / 100)).toFixed(2) : service.price)
    : 0

  const ticket = store.bookings.find((b) => b.code === code)
  if (ticket) {
    return (
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div className="hero-banner">
          <div>
            <span className="hero-kicker">🎄 Rezervasiya</span>
            <h1 role="status">{ticket.status === 'cancelled' ? 'Növbə ləğv edildi' : 'Növbəniz təsdiqləndi!'}</h1>
            <p>Bayram günlərində sizi gözləyirik.</p>
          </div>
        </div>
        <Ticket booking={ticket} store={store} extras={extras} />
        <button
          type="button"
          className="main"
          onClick={() => { setCode(null); setPick({ masterId: 0, date: bakuNow().date }) }}
        >
          + Yeni növbə yazıl
        </button>
      </div>
    )
  }

  const today = bakuNow().date
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i))
  const slots = service ? freeSlots(store.bookings, salon, service, date, masterId) : []
  const masterName = masterId === 0
    ? 'Fərqi yoxdur (ilk boş usta)'
    : salon?.masters.find((m) => m.id === masterId)?.name

  function submit(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    try {
      setCode(store.book({ ...pick, name: f.get('name'), phone: f.get('phone') }).code)
      scrollTo(0, 0)
    } catch (x) {
      setError(x.message)
    }
  }

  const step = !salon ? 1 : !service ? 2 : start == null ? 3 : 4

  return (
    <>
      <div className="stepper" aria-label="Addımlar">
        <span className={`step-chip ${step > 1 ? 'done' : 'active'}`}>1. Salon</span>
        <span className={`step-chip ${step > 2 ? 'done' : step === 2 ? 'active' : ''}`}>2. Xidmət</span>
        <span className={`step-chip ${step > 3 ? 'done' : step === 3 ? 'active' : ''}`}>3. Usta və vaxt</span>
        <span className={`step-chip ${step === 4 ? 'active' : ''}`}>4. Təsdiq</span>
      </div>

      <div className="booking-grid">
        <div className="booking-main">
          <section className="card">
            <h2>1. Salon seçin</h2>
            <div className="opts">
              {SALONS.map((s) => (
                <Option
                  key={s.id}
                  on={s === salon}
                  title={s.name}
                  note={`${s.address} • ★ ${s.rating}`}
                  right={`${s.open}–${s.close}`}
                  onClick={() => choose({ salon: s, service: null, masterId: 0 })}
                />
              ))}
            </div>
          </section>

          {salon && (
            <section className="card">
              <h2>2. Xidmət seçin</h2>
              <div className="opts">
                {salon.services.map((v) => (
                  <Option
                    key={v.id}
                    on={v === service}
                    title={v.name}
                    note={`${v.minutes} dəqiqə`}
                    right={`${v.price} ₼`}
                    onClick={() => choose({ service: v })}
                  />
                ))}
              </div>
            </section>
          )}

          {service && (
            <section className="card">
              <h2>3. Usta, gün və saat</h2>
              <div className="row" style={{ marginBottom: '16px' }}>
                {[{ id: 0, name: 'Fərqi yoxdur' }, ...salon.masters].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={m.id === masterId}
                    onClick={() => choose({ masterId: m.id })}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="days">
                {days.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={d === date}
                    aria-label={`${weekday(d)} ${niceDate(d)}`}
                    onClick={() => choose({ date: d })}
                  >
                    <small>{d === today ? 'Bu gün' : weekday(d)}</small>
                    <strong>{+d.slice(8)}</strong>
                  </button>
                ))}
              </div>

              <div className="times">
                {slots.map((s) => (
                  <button
                    key={s.start}
                    type="button"
                    aria-pressed={s.start === start}
                    onClick={() => choose({ start: s.start })}
                  >
                    {toText(s.start)}
                  </button>
                ))}
              </div>
              {!slots.length && (
                <p className="muted" role="status">Bu gün üçün boş vaxt yoxdur. Başqa gün seçin.</p>
              )}
            </section>
          )}

          {service && start != null && (
            <section className="card">
              <h2>4. Məlumatlarınız</h2>
              <form onSubmit={submit}>
                <label>Adınız<input name="name" autoComplete="name" maxLength="60" placeholder="Ad və soyad" required /></label>
                <label>Telefon<input name="phone" type="tel" autoComplete="tel" placeholder="050 123 45 67" required /></label>
                {error && <p className="err" role="alert">{error}</p>}
                <button className="main">Növbəni təsdiqlə</button>
              </form>
            </section>
          )}
        </div>

        <aside className="card sticky-card summary-card" aria-label="Sifariş xülasəsi">
          <div className="summary-head">
            <span className="pill-chip">✨ Sifariş xülasəsi</span>
          </div>
          <dl className="summary-dl">
            <dt>Salon</dt>
            <dd>{salon ? salon.name : <span className="muted">Seçilməyib</span>}</dd>
            <dt>Xidmət</dt>
            <dd>{service ? `${service.name} (${service.minutes} dəq)` : <span className="muted">Seçilməyib</span>}</dd>
            <dt>Usta</dt>
            <dd>{salon ? masterName : <span className="muted">—</span>}</dd>
            <dt>Tarix</dt>
            <dd>{niceDate(date)}</dd>
            <dt>Saat</dt>
            <dd>{start != null ? toText(start) : <span className="muted">Seçilməyib</span>}</dd>
          </dl>
          <div className="promo-box">
            <label style={{ fontSize: '12.5px' }}>
              Promo kod (məs: YENIIL2027)
              <input
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="YENIIL2027"
                maxLength="16"
              />
            </label>
            {discountPct > 0 && (
              <div style={{ color: 'var(--accent)', fontSize: '12.5px', fontWeight: 600, marginTop: '6px' }}>
                ✓ {discountPct}% Yeni İl endirimi tətbiq olundu
              </div>
            )}
          </div>
          <div className="summary-total">
            <span>Ümumi məbləğ</span>
            <strong>{service ? `${finalPrice} ₼` : '0 ₼'}</strong>
          </div>
        </aside>
      </div>
    </>
  )
}
