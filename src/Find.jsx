import { useState } from 'react'
import Ticket from './Ticket.jsx'

export default function Find({ store, extras }) {
  const [code, setCode] = useState('')
  const found = store.bookings.find((b) => b.code === code)

  return (
    <>
      <div className="hero-banner">
        <div>
          <span className="hero-kicker">🔎 Rezervasiya Axtarışı</span>
          <h1>Növbəmi tap</h1>
          <p>Yazılış zamanı verilən kodu daxil edərək növbə statusunu yoxlayın.</p>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '20px' }}>
        <form onSubmit={(e) => { e.preventDefault(); setCode(new FormData(e.target).get('code').trim().toUpperCase()) }}>
          <label>
            Növbə kodu
            <input name="code" autoComplete="off" maxLength="12" placeholder="Məs: A7K9P2" required />
          </label>
          <button className="main">Növbəni göstər</button>
        </form>
      </section>

      {found && <Ticket key={found.code} booking={found} store={store} extras={extras} />}
      {code && !found && <p className="err" role="alert">Bu kodla növbə tapılmadı.</p>}
    </>
  )
}
