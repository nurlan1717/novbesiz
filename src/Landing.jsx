import { useState } from 'react'
import { SALONS } from './data.js'
import { Reveal } from './Reveal.jsx'

const CATEGORIES = ['Hamısı', '♥ Sevimlilər', 'Saç kəsimi', 'Saqqal', 'Manikür', 'Qaş düzəltmə']

const STEPS = [
  { num: '01', title: 'Salon və xidməti seç', text: 'Qiymət, müddət və usta reytinqinə baxaraq sizə uyğun salonu seçin.' },
  { num: '02', title: 'Boş saatı götür', text: 'Real vaxt cədvəlindən boş saatı seçin — zəng etməyə ehtiyac yoxdur.' },
  { num: '03', title: 'Kodla gəl, növbə gözləmə', text: 'Dərhal təsdiq kodu alın və seçdiyiniz saatda birbaşa xidmətə başlayın.' },
]

function TrustIcon({ name }) {
  const props = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'bolt') return <svg {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
  if (name === 'star') return <svg {...props}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
  if (name === 'tag') return <svg {...props}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>
  return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
}

export default function Landing({ extras }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Hamısı')
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewSalonId, setReviewSalonId] = useState(SALONS[0].id)
  const [promoCopied, setPromoCopied] = useState(false)

  const q = search.trim().toLowerCase()
  const filteredSalons = SALONS.filter((salon) => {
    if (category === '♥ Sevimlilər' && !extras.favs.includes(salon.id)) return false
    const matchesCat =
      category === 'Hamısı' ||
      category === '♥ Sevimlilər' ||
      salon.services.some((s) => s.name.toLowerCase().includes(category.toLowerCase()))
    if (!matchesCat) return false
    if (!q) return true
    return (
      salon.name.toLowerCase().includes(q) ||
      salon.address.toLowerCase().includes(q) ||
      salon.services.some((s) => s.name.toLowerCase().includes(q))
    )
  })

  function submitReview(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    extras.addReview({
      salonId: Number(reviewSalonId),
      author: f.get('author'),
      rating: reviewRating,
      text: f.get('text'),
    })
    e.target.reset()
    setReviewRating(5)
    setShowReviewForm(false)
  }

  function copyPromo() {
    navigator.clipboard?.writeText('YENIIL2027').then(() => {
      setPromoCopied(true)
      setTimeout(() => setPromoCopied(false), 2000)
    }).catch(() => {})
  }

  return (
    <div className="landing">
      <section className="editorial-hero">
        <div className="editorial-kicker hero-in" style={{ animationDelay: '0ms' }}>
          <span className="kicker-dot" aria-hidden="true" />
          <span>BAKI • ONLAYN NÖVBƏ SİSTEMİ</span>
        </div>

        <h1 className="hero-in" style={{ animationDelay: '70ms' }}>
          Seçilmiş salonlar.
          <span className="serif-italic">Növbəsiz xidmət.</span>
        </h1>

        <p className="editorial-sub hero-in" style={{ animationDelay: '140ms' }}>
          Bakı üzrə gözəllik salonları və bərbərlərə zəng etmədən onlayn yazılın.
          Şəffaf qiymətlər, real vaxt cədvəli və dərhal təsdiq kodu ilə bayram təcrübəsi.
        </p>

        <div className="hero-ctas hero-in" style={{ animationDelay: '210ms' }}>
          <a href="#/yazil" className="btn-cta">Növbə götür →</a>
          <a href="#/novbem" className="btn-cta-outline">Növbəmi yoxla</a>
          <button type="button" className="btn-cta-outline" onClick={copyPromo}>
            {promoCopied ? '✓ YENIIL2027 kopyalandı' : 'Promo: YENIIL2027 (-15%)'}
          </button>
        </div>

        <div className="hero-search-box hero-in" style={{ animationDelay: '270ms' }}>
          <svg className="search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            aria-label="Salon və ya xidmət axtar"
            placeholder="Salon, ünvan və ya xidmət axtar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <a href="#salonlar" className="btn-cta" style={{ padding: '9px 18px' }}>Axtar</a>
        </div>

        <div className="cat-pills hero-in" style={{ animationDelay: '320ms' }} role="group" aria-label="Xidmət kateqoriyaları">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className="cat-pill"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <Reveal as="section" className="trust-bar" aria-label="Üstünlüklər">
        <div className="trust-cell">
          <span className="trust-ico"><TrustIcon name="bolt" /></span>
          <div><strong>Ani təsdiq</strong><span>Dərhal növbə kodu</span></div>
        </div>
        <div className="trust-cell">
          <span className="trust-ico"><TrustIcon name="star" /></span>
          <div><strong>Real reytinqlər</strong><span>Təsdiqlənmiş rəylər</span></div>
        </div>
        <div className="trust-cell">
          <span className="trust-ico"><TrustIcon name="tag" /></span>
          <div><strong>Bayram endirimi</strong><span>YENIIL2027 ilə -15%</span></div>
        </div>
        <div className="trust-cell">
          <span className="trust-ico"><TrustIcon name="cal" /></span>
          <div><strong>Təqvimə əlavə</strong><span>.ics fayl dəstəyi</span></div>
        </div>
      </Reveal>

      <section className="landing-section" id="salonlar">
        <Reveal className="section-head row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2>Seçilmiş salonlar və bərbərlər</h2>
            <p className="muted">Reytinqlərə baxın, sevimlilərə əlavə edin və dərhal yazılın</p>
          </div>
          <a href="#/yazil" style={{ fontWeight: 600, textDecoration: 'none', fontSize: '14px' }}>
            Bütün saatlara bax →
          </a>
        </Reveal>

        {!filteredSalons.length && (
          <div className="empty-state">
            <strong>Uyğun salon tapılmadı</strong>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              {category === '♥ Sevimlilər'
                ? 'Hələ heç bir salonu sevimlilərə əlavə etməmisiniz.'
                : 'Başqa açar söz və ya kateqoriya sınayın.'}
            </p>
          </div>
        )}

        <div className="salons-grid">
          {filteredSalons.map((salon, i) => {
            const { avg, count } = extras.ratingFor(salon, salon.rating, salon.reviews)
            const isFav = extras.favs.includes(salon.id)
            return (
              <Reveal key={salon.id} delay={i * 90} as="article" className="card bento-card salon-card">
                <div className="salon-banner">
                  <span className="salon-cat">{salon.category}</span>
                  <div className="row" style={{ gap: '8px' }}>
                    <span className="salon-rating">★ {avg} <small>({count})</small></span>
                    <button
                      type="button"
                      className={isFav ? 'fav-btn active' : 'fav-btn'}
                      aria-label={isFav ? 'Sevimlilərdən çıxar' : 'Sevimlilərə əlavə et'}
                      aria-pressed={isFav}
                      onClick={() => extras.toggleFav(salon.id)}
                    >
                      {isFav ? '♥' : '♡'}
                    </button>
                  </div>
                </div>

                <div className="salon-card-head">
                  <div>
                    <h3>{salon.name}</h3>
                    <p className="muted" style={{ margin: '4px 0 0', fontSize: '13.5px' }}>{salon.address}</p>
                  </div>
                  <span className="pill-chip">{salon.open}–{salon.close}</span>
                </div>

                <div className="masters-row">
                  {salon.masters.map((m) => (
                    <span key={m.id} className="master-chip">
                      <span className="master-dot">{m.name.slice(0, 2).toUpperCase()}</span>
                      {m.name}
                    </span>
                  ))}
                </div>

                <ul className="service-list">
                  {salon.services.map((srv) => (
                    <li key={srv.id}>
                      <span>{srv.name} <small className="muted">• {srv.minutes} dəq</small></span>
                      <strong>{srv.price} ₼</strong>
                    </li>
                  ))}
                </ul>

                <a href="#/yazil" className="btn-cta" style={{ width: '100%', justifyContent: 'center' }}>
                  Bu salona yazıl →
                </a>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="landing-section">
        <Reveal className="section-head">
          <h2>Necə işləyir?</h2>
          <p className="muted">Qeydiyyat tələb olunmur — 3 sadə addım</p>
        </Reveal>
        <div className="editorial-steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.num} delay={i * 90} className="editorial-step">
              <span className="editorial-num">{s.num}</span>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <Reveal className="section-head row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2>Müştəri rəyləri ({extras.reviews.length})</h2>
            <p className="muted">Real təcrübələr və xidmət qiymətləndirmələri</p>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setShowReviewForm((v) => !v)}
          >
            {showReviewForm ? 'Bağla' : '★ Rəy yaz'}
          </button>
        </Reveal>

        {showReviewForm && (
          <form className="card" style={{ marginBottom: '18px' }} onSubmit={submitReview}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>Təcrübənizi paylaşın</h3>
              <div className="star-picker" role="group" aria-label="Ulduz sayı">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={n <= reviewRating ? 'star-btn on' : 'star-btn'}
                    onClick={() => setReviewRating(n)}
                    aria-label={`${n} ulduz`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="row" style={{ gap: '12px' }}>
              <label style={{ flex: '1 1 200px' }}>
                Salon
                <select value={reviewSalonId} onChange={(e) => setReviewSalonId(e.target.value)}>
                  {SALONS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label style={{ flex: '1 1 200px' }}>
                Adınız
                <input name="author" maxLength="40" placeholder="Məs: Elvin R." required />
              </label>
            </div>
            <label>
              Rəyiniz
              <input name="text" maxLength="240" placeholder="Xidmət və usta haqqında fikriniz..." required />
            </label>
            <button className="main" style={{ justifySelf: 'start' }}>Rəyi dərc et</button>
          </form>
        )}

        <div className="reviews-grid">
          {extras.reviews.slice(0, 6).map((r, i) => {
            const salonName = SALONS.find((s) => s.id === r.salonId)?.name || 'Salon'
            return (
              <Reveal key={r.id} delay={i * 70} className="card bento-card">
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ color: 'var(--accent)', fontSize: '13.5px', letterSpacing: '1px' }}>
                    {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                  </span>
                  <small className="muted">{r.date}</small>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: '14.5px', lineHeight: 1.55 }}>“{r.text}”</p>
                <div className="muted" style={{ fontSize: '13px' }}>
                  <strong style={{ color: '#ffffff' }}>{r.author}</strong> • {salonName}
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      <Reveal as="section" className="partner-cta">
        <div>
          <span className="editorial-kicker" style={{ marginBottom: '12px' }}>
            <span className="kicker-dot" aria-hidden="true" />
            <span>SALON SAHİBLƏRİ ÜÇÜN</span>
          </span>
          <h2>Salonunuzu və ustalarınızı tək paneldən idarə edin</h2>
          <p>Günlük gəlir, usta statistikası, CSV ixrac və real vaxt cədvəli.</p>
        </div>
        <a href="#/admin" className="btn-cta">Admin panelinə keç →</a>
      </Reveal>
    </div>
  )
}
