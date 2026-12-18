import { useEffect, useState } from 'react'

const REVIEWS_KEY = 'novbe-reviews'
const FAVS_KEY = 'novbe-favs'

const INITIAL_REVIEWS = [
  { id: 'r1', salonId: 2, author: 'Kamran Ə.', rating: 5, text: 'Bayram qabağı zəng edib gözləmədən 20 saniyəyə yer tutdum. Çox rahatdır.', date: '2026-12-15' },
  { id: 'r2', salonId: 1, author: 'Nigar M.', rating: 5, text: 'Qiymətlər və boş saatlar əvvəlcədən görünür, usta seçimi də çox əlverişlidir.', date: '2026-12-16' },
  { id: 'r3', salonId: 2, author: 'Rəşad V.', rating: 5, text: 'Təsdiq kodu sistemi əladır, vaxt dəyişəndə bir kliklə ləğv edib yenisini seçdim.', date: '2026-12-17' },
  { id: 'r4', salonId: 1, author: 'Aytən S.', rating: 4, text: 'Salon çox təmizdir, manikür xidmətindən razı qaldım.', date: '2026-12-18' },
]

function readJson(key, fallback) {
  try {
    const val = JSON.parse(localStorage.getItem(key))
    return Array.isArray(val) ? val : fallback
  } catch {
    return fallback
  }
}

export function useExtras() {
  const [reviews, setReviews] = useState(() => readJson(REVIEWS_KEY, INITIAL_REVIEWS))
  const [favs, setFavs] = useState(() => readJson(FAVS_KEY, []))

  useEffect(() => {
    const sync = () => {
      setReviews(readJson(REVIEWS_KEY, INITIAL_REVIEWS))
      setFavs(readJson(FAVS_KEY, []))
    }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [])

  function addReview({ salonId, author, rating, text, bookingCode }) {
    const entry = {
      id: `r-${Date.now()}`,
      salonId,
      author: (author || 'Anonim').trim().slice(0, 40),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      text: (text || '').trim().slice(0, 240),
      bookingCode: bookingCode || null,
      date: new Date().toISOString().slice(0, 10),
    }
    const next = [entry, ...reviews]
    try { localStorage.setItem(REVIEWS_KEY, JSON.stringify(next)) } catch {}
    setReviews(next)
    return entry
  }

  function toggleFav(salonId) {
    const next = favs.includes(salonId)
      ? favs.filter((id) => id !== salonId)
      : [...favs, salonId]
    try { localStorage.setItem(FAVS_KEY, JSON.stringify(next)) } catch {}
    setFavs(next)
  }

  function ratingFor(salon, fallbackRating, fallbackCount) {
    const list = reviews.filter((r) => r.salonId === salon.id)
    if (!list.length) return { avg: fallbackRating, count: fallbackCount }
    const sum = list.reduce((s, r) => s + r.rating, 0)
    return {
      avg: (sum / list.length).toFixed(1),
      count: list.length,
    }
  }

  return { reviews, favs, addReview, toggleFav, ratingFor }
}
