import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SALONS } from './src/data.js'
import { addDays, bakuNow, canCancel, cleanPhone, freeSlots, makeBooking, toText } from './src/logic.js'

const salon = SALONS[0], service = salon.services[0], master = salon.masters[0].id
const now = { date: '2026-12-18', minute: 15 * 60 + 10 }, date = '2026-12-19'
const req = (x = {}) => ({ salon, service, masterId: master, date, start: 720, name: 'Test', phone: '050 123 45 67', ...x })
const times = (list, d = date, m = master) => freeSlots(list, salon, service, d, m, now).map((s) => toText(s.start))

test('növbə üst-üstə düşən vaxtları bağlayır', () => {
  const t = times([makeBooking([], req(), now)])
  for (const x of ['11:30', '12:00', '12:30']) assert(!t.includes(x))
  assert(t.includes('11:00') && t.includes('13:00'))
})
test('son növbə bağlanma saatında bitir', () => assert.equal(times([]).at(-1), '19:00'))
test('dolu vaxt verilmir, boş usta varsa ona yazılır', () => {
  const a = makeBooking([], req(), now)
  assert.throws(() => makeBooking([a], req(), now), /doludur/)
  assert.equal(makeBooking([a], req({ masterId: 0 }), now).masterId, salon.masters[1].id)
})
test('ləğv vaxtı açır', () => {
  const a = { ...makeBooking([], req(), now), status: 'cancelled' }
  assert(times([a]).includes('12:00'))
  assert(!canCancel(a, now))
})
test('keçmiş saat, keçmiş gün və uzaq gün göstərilmir', () => {
  assert.equal(times([], now.date)[0], '15:30')
  assert.deepEqual(times([], '2026-12-17'), [])
  assert.deepEqual(times([], addDays(now.date, 14)), [])
})
test('bir nömrə ilə ən çox 3 aktiv növbə', () => {
  const list = []
  for (const start of [600, 720, 840]) list.push(makeBooking(list, req({ start }), now))
  assert.throws(() => makeBooking(list, req({ start: 960 }), now), /ən çox 3/)
  assert.ok(makeBooking(list, req({ start: 960, bySalon: true }), now))
})
test('telefon', () => {
  for (const p of ['050 123 45 67', '+994501234567', '501234567']) assert.equal(cleanPhone(p), '+994501234567')
  assert.equal(cleanPhone('123'), null)
  assert.equal(makeBooking([], req({ phone: '', bySalon: true }), now).phone, '')
})
test('Bakı vaxtı', () => assert.deepEqual(bakuNow(Date.UTC(2026, 11, 18, 21, 5)), { date, minute: 65 }))
