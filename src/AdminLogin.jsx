import { useState } from 'react'
import { DEMO_ADMIN, loginAdmin } from './auth.js'
import Logo from './Logo.jsx'

export default function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    setError('')
    try {
      loginAdmin(username, password)
      onSuccess()
    } catch (err) {
      setError(err.message)
    }
  }

  function fillDemo() {
    setUsername(DEMO_ADMIN.username)
    setPassword(DEMO_ADMIN.password)
    setError('')
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-head" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Logo subtitle="Admin İdarəetmə" />
          <span className="pill-chip">🔐 Giriş</span>
        </div>

        <p className="muted" style={{ margin: '0 0 18px', fontSize: '14px' }}>
          Salon cədvəlini, gəlirləri və müştəri növbələrini idarə etmək üçün daxil olun.
        </p>

        <form onSubmit={submit}>
          <label>
            İstifadəçi adı
            <input
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
            />
          </label>

          <label>
            Şifrə
            <div className="pass-wrap">
              <input
                name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="pass-toggle"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
              >
                {showPass ? 'Gizlət' : 'Göstər'}
              </button>
            </div>
          </label>

          {error && <p className="err" role="alert">{error}</p>}

          <button className="main" style={{ width: '100%', marginTop: '4px' }}>
            Admin panelinə daxil ol
          </button>
        </form>

        <div className="demo-box">
          <div>
            <strong>Statik demo giriş:</strong>
            <div className="muted" style={{ fontSize: '13px' }}>
              İstifadəçi: <code>{DEMO_ADMIN.username}</code> • Şifrə: <code>{DEMO_ADMIN.password}</code>
            </div>
          </div>
          <button type="button" className="btn-sm" onClick={fillDemo}>Doldur</button>
        </div>

        <div style={{ marginTop: '18px', textAlign: 'center' }}>
          <a href="#/" style={{ fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
            ← İstifadəçi saytına qayıt
          </a>
        </div>
      </div>
    </div>
  )
}
