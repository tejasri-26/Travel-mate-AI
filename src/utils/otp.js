const OTP_SESSION_PREFIX = 'travelmate-otp-session:'
export const DEMO_OTP = '123456'

function sessionKey(purpose = 'login', phone = '') {
  const normalizedPhone = normalizePhone(phone)
  return `${OTP_SESSION_PREFIX}${purpose}:${normalizedPhone || 'default'}`
}

function normalizePhone(phone = '') {
  return String(phone || '').replace(/\D/g, '').slice(-10)
}

function normalizeEmail(email = '') {
  return String(email || '').trim().toLowerCase()
}

function getEndpoint(name) {
  return import.meta.env?.[name] || ''
}

export async function sendOtpRequest({ phone, email, purpose = 'login' }) {
  const normalizedPhone = normalizePhone(phone)
  const normalizedEmail = normalizeEmail(email)
  const sendEndpoint = getEndpoint('VITE_OTP_SEND_ENDPOINT')

  if (!/^[0-9]{10}$/.test(normalizedPhone)) {
    throw new Error('Enter a valid 10-digit phone number before sending OTP.')
  }

  if (sendEndpoint) {
    const response = await fetch(sendEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: normalizedPhone, email: normalizedEmail, purpose })
    })

    if (!response.ok) throw new Error('OTP provider failed')
    const data = await response.json().catch(() => ({}))
    return {
      mode: 'real',
      sessionId: data.sessionId || `${purpose}-${normalizedPhone}`,
      message: 'Real OTP requested through configured backend/SMS provider.'
    }
  }

  // Frontend-only hackathon mode: fixed visible OTP so the flow always works in demo.
  const payload = {
    phone: normalizedPhone,
    email: normalizedEmail,
    purpose,
    code: DEMO_OTP,
    expiresAt: Date.now() + 10 * 60 * 1000,
    sessionId: `${purpose}-${normalizedPhone}-${Date.now()}`
  }
  localStorage.setItem(sessionKey(purpose, normalizedPhone), JSON.stringify(payload))
  localStorage.setItem(sessionKey(purpose), JSON.stringify(payload))
  return {
    mode: 'demo',
    sessionId: payload.sessionId,
    code: DEMO_OTP,
    message: 'Demo OTP generated. Use 123456. Connect backend SMS/email endpoints for real OTP.'
  }
}

export async function verifyOtpRequest({ phone, email, purpose = 'login', sessionId, code }) {
  const normalizedPhone = normalizePhone(phone)
  const normalizedEmail = normalizeEmail(email)
  const normalizedCode = String(code || '').trim()
  const verifyEndpoint = getEndpoint('VITE_OTP_VERIFY_ENDPOINT')

  if (verifyEndpoint) {
    const response = await fetch(verifyEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: normalizedPhone, email: normalizedEmail, purpose, sessionId, code: normalizedCode })
    })

    if (!response.ok) return { ok: false, message: 'OTP verification failed.' }
    const data = await response.json().catch(() => ({}))
    return { ok: data.ok !== false, message: data.message || 'OTP verified by backend provider.' }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(sessionKey(purpose, normalizedPhone)) || localStorage.getItem(sessionKey(purpose)) || 'null')
    if (!saved) return { ok: false, message: 'OTP expired or not sent yet. Click Send OTP again.' }
    if (saved.expiresAt < Date.now()) return { ok: false, message: 'OTP expired. Send OTP again.' }
    if (saved.phone && saved.phone !== normalizedPhone) return { ok: false, message: 'Phone number changed after OTP was sent. Send OTP again.' }
    if (![saved.code, DEMO_OTP].includes(normalizedCode)) return { ok: false, message: 'Incorrect OTP. In demo mode use 123456.' }
    return { ok: true, message: 'Demo OTP verified.' }
  } catch {
    return { ok: false, message: 'OTP verification data unavailable. Send OTP again.' }
  }
}
