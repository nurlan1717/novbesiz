// Statik saytda server yoxdur: növbələr yalnız bu brauzerdə saxlanır.
// Real istifadə üçün yalnız bu fayl serverə (API-yə) bağlanmalıdır.
import { useEffect, useState } from 'react'
import { makeBooking } from './logic.js'

const KEY = 'novbe-bookings'

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    throw new Error('Brauzer məlumatı saxlamağa icazə vermir. Gizli rejimdən çıxıb yenidən yoxlayın.')
  }
}

export function useBookings() {
  const [bookings, setBookings] = useState(read)
  useEffect(() => {
    // Başqa pəncərədə yazılan növbə burada da görünsün.
    const sync = () => setBookings(read())
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [])

  const save = (list) => { write(list); setBookings(list) }
  return {
    bookings,
    // Hər dəfə ən son siyahı oxunur ki, iki pəncərə eyni vaxtı götürməsin.
    book(data) {
      const list = read()
      const b = makeBooking(list, data)
      save([...list, b])
      return b
    },
    setStatus(code, status) {
      save(read().map((b) => (b.code === code && b.status === 'booked' ? { ...b, status } : b)))
    },
  }
}
