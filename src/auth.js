// Statik sayt üçün sadə brauzer-daxili admin sessiyası (server yoxdur).
const SESSION_KEY = 'novbe-admin-auth'

export const DEMO_ADMIN = {
  username: 'admin',
  password: 'yeniil2027',
}

export function isAdminLoggedIn() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function loginAdmin(username, password) {
  const u = (username || '').trim().toLowerCase()
  const p = password || ''
  if (u !== DEMO_ADMIN.username || p !== DEMO_ADMIN.password) {
    throw new Error('İstifadəçi adı və ya şifrə yanlışdır.')
  }
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // sessionStorage bağlı olsa belə yaddaşda davam etsin
  }
}

export function logoutAdmin() {
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}
