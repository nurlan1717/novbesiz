// Növbə qaydaları. Burada React və brauzer yoxdur, ona görə ayrıca test olunur.
export const STEP = 30
export const DAYS_AHEAD = 14
export const MAX_ACTIVE = 3

const pad = (n) => String(n).padStart(2, '0')
export const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const toText = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

// Bakı vaxtı (UTC+4), istifadəçinin kompüterindəki saat qurşağından asılı deyil.
export function bakuNow(ms = Date.now()) {
  const d = new Date(ms + 4 * 3600_000)
  return { date: d.toISOString().slice(0, 10), minute: d.getUTCHours() * 60 + d.getUTCMinutes() }
}

export function addDays(date, n) {
  const d = new Date(date + 'T00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
const WEEK = ['B.', 'B.e.', 'Ç.a.', 'Ç.', 'C.a.', 'C.', 'Ş.']
export const niceDate = (date) => { const [, m, d] = date.split('-'); return `${+d} ${MONTHS[m - 1]}` }
export const weekday = (date) => WEEK[new Date(date + 'T00:00Z').getUTCDay()]

export function cleanPhone(value) {
  const d = value.replace(/\D/g, '').replace(/^994/, '').replace(/^0+/, '')
  return d.length === 9 ? '+994' + d : null
}

const isFuture = (b, now) => b.date > now.date || (b.date === now.date && b.start > now.minute)
export const canCancel = (b, now = bakuNow()) => b.status === 'booked' && isFuture(b, now)

// Boş vaxtlar: [{ start, masters: [boş ustaların id-si] }]
export function freeSlots(bookings, salon, service, date, masterId = 0, now = bakuNow()) {
  if (date < now.date || date >= addDays(now.date, DAYS_AHEAD)) return []
  const day = bookings.filter((b) => b.salonId === salon.id && b.date === date && b.status !== 'cancelled')
  const masters = salon.masters.filter((m) => !masterId || m.id === masterId)
  const result = []
  for (let start = toMin(salon.open); start + service.minutes <= toMin(salon.close); start += STEP) {
    if (date === now.date && start <= now.minute) continue
    const end = start + service.minutes
    const free = masters.filter((m) => day.every((b) => b.masterId !== m.id || end <= b.start || start >= b.end))
    if (free.length) result.push({ start, masters: free.map((m) => m.id) })
  }
  return result
}

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()

// Yeni növbəni qaytarır, alınmasa anlaşılan xəta atır.
export function makeBooking(bookings, { salon, service, masterId = 0, date, start, name, phone, bySalon = false }, now = bakuNow()) {
  name = name.trim().replace(/\s+/g, ' ')
  if (!name) throw new Error('Adı yazın.')
  const tel = bySalon && !phone.trim() ? '' : cleanPhone(phone)
  if (tel === null) throw new Error('Telefon nömrəsini belə yazın: 050 123 45 67')
  const slot = freeSlots(bookings, salon, service, date, masterId, now).find((s) => s.start === start)
  if (!slot) throw new Error('Bu vaxt artıq doludur. Başqa vaxt seçin.')
  if (!bySalon && bookings.filter((b) => b.phone === tel && canCancel(b, now)).length >= MAX_ACTIVE)
    throw new Error(`Bir nömrə ilə ən çox ${MAX_ACTIVE} aktiv növbə olar.`)
  // Ad və qiymət növbəyə yazılır: sonra qiymət dəyişsə də köhnə növbə düzgün qalır.
  return {
    code: newCode(), salonId: salon.id, masterId: slot.masters[0], date, start, end: start + service.minutes,
    service: service.name, price: service.price, name, phone: tel, status: 'booked',
  }
}
