import { useState } from 'react'
import { SALONS } from './data.js'
import { canCancel, niceDate, toText } from './logic.js'

export const STATUS = { booked: 'Təsdiqlənib', done: 'Gəldi', noshow: 'Gəlmədi', cancelled: 'Ləğv edilib' }

function toIcsUtc(dateStr, minutes) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const hh = Math.floor(minutes / 60)
  const mm = minutes % 60
  // Bakı UTC+4 olduğu üçün UTC-yə çevirmək üçün 4 saat çıxılır
  const dt = new Date(Date.UTC(y, m - 1, d, hh - 4, mm, 0))
  return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

export default function Ticket({ booking: b, store, extras }) {
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [stars, setStars] = useState(5)
  const [reviewText, setReviewText] = useState('')

  const salon = SALONS.find((s) => s.id === b.salonId)
  const masterName = salon?.masters.find((m) => m.id === b.masterId)?.name
  const alreadyRated = extras?.reviews?.some((r) => r.bookingCode === b.code)

  const rows = [
    ['Salon', salon?.name],
    ['Ünvan', salon?.address],
    ['Xidmət', `${b.service} • ${b.price} ₼`],
    ['Usta', masterName],
    ['Vaxt', `${niceDate(b.date)}, ${toText(b.start)}–${toText(b.end)}`],
  ]

  function cancel() {
    if (!confirm('Növbəni ləğv edək?')) return
    try {
      store.setStatus(b.code, 'cancelled')
    } catch (e) {
      setError(e.message)
    }
  }

  function copyCode() {
    navigator.clipboard?.writeText(b.code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }).catch(() => {})
  }

  function downloadIcs() {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//NovbeSIZ//AZ',
      'BEGIN:VEVENT',
      `UID:${b.code}@novbe`,
      `DTSTAMP:${toIcsUtc(b.date, b.start)}`,
      `DTSTART:${toIcsUtc(b.date, b.start)}`,
      `DTEND:${toIcsUtc(b.date, b.end)}`,
      `SUMMARY:${salon?.name || 'Salon'} — ${b.service} (${b.code})`,
      `LOCATION:${salon?.address || 'Bakı'}`,
      `DESCRIPTION:Usta: ${masterName || ''}\\nKod: ${b.code}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `novbesiz-${b.code}.ics`
    a.click()
    URL.revokeObjectURL(url)
  }

  function submitRating(e) {
    e.preventDefault()
    if (!extras) return
    extras.addReview({
      salonId: b.salonId,
      author: b.name,
      rating: stars,
      text: reviewText || `${b.service} xidmətindən razı qaldım.`,
      bookingCode: b.code,
    })
    setReviewText('')
  }

  return (
    <div className="ticket">
      <div className="ticket-head">
        <div>
          <div className="muted" style={{ fontSize: '12px', fontWeight: 600 }}>NÖVBƏ KODU</div>
          <div className="code">{b.code}</div>
        </div>
        <div className="row">
          <span className={`badge badge-${b.status}`}>{STATUS[b.status]}</span>
          <button type="button" className="btn-sm" onClick={copyCode}>
            {copied ? '✓ Kopyalandı' : 'Kodu kopyala'}
          </button>
          {b.status !== 'cancelled' && (
            <button type="button" className="btn-sm" onClick={downloadIcs}>
              📅 Təqvimə əlavə et
            </button>
          )}
        </div>
      </div>

      <dl>
        {rows.map(([k, v]) => [
          <dt key={k}>{k}</dt>,
          <dd key={k + 'v'}>{v}</dd>,
        ])}
      </dl>

      {canCancel(b) && (
        <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--line-soft)' }}>
          <p className="muted" style={{ margin: '0 0 10px', fontSize: '13px' }}>
            Kodu yadda saxlayın. Növbəyə baxmaq və ya ləğv etmək üçün lazımdır.
          </p>
          <button type="button" className="btn-sm btn-danger" onClick={cancel}>Növbəni ləğv et</button>
        </div>
      )}

      {extras && b.status !== 'cancelled' && (
        <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px dashed var(--line)' }}>
          {alreadyRated ? (
            <p style={{ margin: 0, color: 'var(--accent)', fontWeight: 600, fontSize: '13.5px' }}>
              ✓ Bu xidməti qiymətləndirdiyiniz üçün təşəkkür edirik!
            </p>
          ) : (
            <form onSubmit={submitRating} style={{ gap: '10px' }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <strong style={{ fontSize: '14px' }}>Xidməti qiymətləndirin</strong>
                <div className="star-picker" role="group" aria-label="Ulduz seçimi">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={n <= stars ? 'star-btn on' : 'star-btn'}
                      onClick={() => setStars(n)}
                      aria-label={`${n} ulduz`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="row">
                <input
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  maxLength="240"
                  placeholder="Qısa rəy yazın (istəyə görə)..."
                  style={{ flex: '1 1 220px' }}
                />
                <button className="btn-sm btn-success">Rəy göndər</button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && <p className="err" role="alert">{error}</p>}
    </div>
  )
}
