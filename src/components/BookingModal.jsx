import { useEffect, useMemo, useState } from 'react'
import { X, ExternalLink, Save, ShieldCheck, ClipboardCopy, ShoppingCart, Phone, LockKeyhole, CreditCard, CheckCircle2 } from 'lucide-react'
import { tatkalRules } from '../data/journeyData'
import { buildComboLegs, officialPortals } from '../data/transportData'
import { savePlan } from '../utils/storage'
import { DEMO_OTP, sendOtpRequest, verifyOtpRequest } from '../utils/otp'

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem('travelmate-user-profile')) || {}
  } catch {
    return {}
  }
}

export default function BookingModal({ open, onClose, plan = {}, mode = 'normal', onSaved }) {
  const [notice, setNotice] = useState('')
  const [flowOpen, setFlowOpen] = useState(false)
  const [bookingStep, setBookingStep] = useState('account')
  const [otpInfo, setOtpInfo] = useState(null)
  const [enteredOtp, setEnteredOtp] = useState('')
  const [account, setAccount] = useState(() => {
    const profile = getProfile()
    return {
      irctcUsername: profile.irctcUsername || '',
      phone: profile.phone || '',
      email: profile.email || '',
      passengerName: profile.name || '',
      paymentMethod: 'UPI'
    }
  })

  useEffect(() => {
    if (!open) return
    const profile = getProfile()
    setAccount((old) => ({
      ...old,
      irctcUsername: old.irctcUsername || profile.irctcUsername || '',
      phone: old.phone || profile.phone || '',
      email: old.email || profile.email || '',
      passengerName: old.passengerName || profile.name || ''
    }))
  }, [open])

  const transport = plan.transportMode || 'Train'
  const portal = officialPortals[transport] || officialPortals.Train
  const emergency = mode === 'emergency'
  const title = emergency
    ? 'Emergency Ticket Preparation Showcase'
    : mode === 'low-network'
      ? 'Low-Data Booking Preparation'
      : `${transport} Ticket Options Showcase`
  const legs = useMemo(() => buildComboLegs(plan.routeCombo || `${transport} only`, plan), [plan, transport])
  const message = emergency
    ? 'Emergency ticket details prepared. Train Tatkal/urgent flight/urgent bus live booking requires authorized provider integration.'
    : mode === 'low-network'
      ? 'Offline-friendly booking preparation. Complete real booking after official provider/API integration.'
      : 'Ticket options are prepared inside the app. In-app purchase is coming soon after authorized provider/license integration.'

  const providerPacket = useMemo(() => {
    return [
      'TravelMate provider-entry packet',
      `Passenger: ${account.passengerName || 'Not entered'}`,
      `IRCTC username: ${account.irctcUsername || 'Not entered'}`,
      `Phone: ${account.phone || 'Not entered'}`,
      `Email: ${account.email || 'Not entered'}`,
      `From: ${plan.from || 'Origin'}`,
      `To: ${plan.to || 'Destination'}`,
      `Date: ${plan.date || 'Select date'}`,
      `Transport: ${transport}`,
      `Route combo: ${plan.routeCombo || `${transport} only`}`,
      `Ticket type/quota: ${plan.ticketType || plan.quota || 'Normal'}`,
      `Class/cabin: ${plan.classType || 'Sleeper/Economy'}`,
      `Passengers: ${plan.passengers || 1}`,
      'Selected legs:',
      ...legs.map((leg) => `Leg ${leg.leg}: ${leg.mode} ${leg.service} (${leg.code}) ${leg.from} → ${leg.to}, ${leg.depart} → ${leg.arrive}, ₹${leg.fare}`)
    ].join('\n')
  }, [account, legs, plan, transport])

  if (!open) return null

  function handleSave() {
    const saved = savePlan({ ...plan, mode })
    onSaved?.(saved)
  }

  async function copyProviderPacket() {
    try {
      await navigator.clipboard.writeText(providerPacket)
      setNotice('Provider-entry packet copied. Paste these details into IRCTC/airline/bus portal. Full external-site auto-fill needs licensed provider API or browser extension permission.')
    } catch {
      setNotice('Clipboard permission was blocked. You can still manually copy the details shown in this modal.')
    }
  }

  function openPortal() {
    setNotice('Opening official portal. Direct auto-fill into IRCTC/airline/bus websites is locked until authorized integration; this app prepares and copies the details safely.')
    window.open(portal, '_blank', 'noopener,noreferrer')
  }

  function startInAppFlow() {
    setFlowOpen(true)
    setBookingStep('account')
    setNotice('In-app booking flow opened in showcase mode. Ticket issue/payment remains locked until license/API approval.')
  }

  async function sendOtp() {
    if (!account.passengerName.trim() || !/^[0-9]{10}$/.test(account.phone.trim())) {
      setNotice('Enter passenger name and valid 10-digit phone number first.')
      return
    }
    if (transport === 'Train' && !account.irctcUsername.trim()) {
      setNotice('IRCTC username is required for train booking preparation.')
      return
    }
    try {
      const result = await sendOtpRequest({ phone: account.phone, email: account.email, purpose: 'booking-flow' })
      setOtpInfo(result)
      setEnteredOtp('')
      setBookingStep('otp')
      setNotice(result.mode === 'real' ? 'Real OTP sent through configured provider.' : 'Demo OTP generated. Enter 123456 or click Use Demo OTP.')
    } catch {
      setNotice('OTP provider failed. Check backend/SMS gateway configuration.')
    }
  }

  async function verifyOtp() {
    const result = await verifyOtpRequest({ phone: account.phone, email: account.email, purpose: 'booking-flow', sessionId: otpInfo?.sessionId, code: enteredOtp })
    if (!result.ok) {
      setNotice(result.message || 'Incorrect OTP.')
      return
    }
    setBookingStep('payment')
    setNotice(`${result.message} Payment methods are visible but final payment is locked until license integration.`)
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="glass max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 shadow-glow">
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/70 pb-4">
          <div>
            <p className="badge mb-3"><ShieldCheck size={14} /> Status: Showcase Mode · in-app booking coming soon</p>
            <h2 className="text-2xl font-black text-white">{title}</h2>
            <p className="mt-2 text-sm text-slate-300">{message}</p>
          </div>
          <button className="btn-soft px-3" onClick={onClose} aria-label="Close booking modal"><X size={18} /></button>
        </div>

        <div className="mt-5 grid gap-3 rounded-2xl border border-slate-700/60 bg-slate-950/70 p-4 text-sm sm:grid-cols-2">
          <p><span className="text-slate-400">Route:</span> <b>{plan.from || 'Hyderabad'} → {plan.to || 'Delhi'}</b></p>
          <p><span className="text-slate-400">Transport:</span> <b>{transport}</b></p>
          <p><span className="text-slate-400">Route combo:</span> <b>{plan.routeCombo || `${transport} only`}</b></p>
          <p><span className="text-slate-400">Date:</span> <b>{plan.date || 'Select date'}</b></p>
          <p><span className="text-slate-400">Ticket:</span> <b>{plan.ticketType || plan.quota || 'Normal'}</b></p>
          <p><span className="text-slate-400">Class/Cabin:</span> <b>{plan.classType || 'Sleeper'}</b></p>
          {transport === 'Flight' && <p><span className="text-slate-400">Airline:</span> <b>{plan.airline || 'Indigo'}</b></p>}
          <p><span className="text-slate-400">Passengers:</span> <b>{plan.passengers || 1}</b></p>
          <p><span className="text-slate-400">Readiness:</span> <b>{plan.readinessScore || 0}%</b></p>
        </div>

        <div className="mt-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
          <h3 className="font-black">Exact option snapshot</h3>
          <div className="mt-2 space-y-2">
            {legs.map((leg) => (
              <p key={`${leg.mode}-${leg.leg}`} className="rounded-xl bg-slate-950/70 p-3"><b>{leg.mode}:</b> {leg.service} ({leg.code}) · {leg.depart} → {leg.arrive} · ₹{leg.fare} · {leg.status}</p>
            ))}
          </div>
        </div>

        {flowOpen && (
          <div className="mt-4 rounded-2xl border border-orange-400/30 bg-orange-400/10 p-4 text-sm text-orange-100">
            <h3 className="text-xl font-black text-white">In-app booking interface · Coming soon</h3>
            <p className="mt-1">This simulates the licensed booking flow: account details → OTP verification → payment-method screen. Final ticket issue remains disabled.</p>

            {bookingStep === 'account' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="font-bold"><span className="mb-2 block">Passenger name</span><input className="input" value={account.passengerName} onChange={(e) => setAccount({ ...account, passengerName: e.target.value })} /></label>
                <label className="font-bold"><span className="mb-2 block">Phone number</span><input className="input" value={account.phone} onChange={(e) => setAccount({ ...account, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} /></label>
                <label className="font-bold"><span className="mb-2 block">Email</span><input className="input" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} /></label>
                {transport === 'Train' && <label className="font-bold"><span className="mb-2 block">IRCTC username</span><input className="input" value={account.irctcUsername} onChange={(e) => setAccount({ ...account, irctcUsername: e.target.value })} /></label>}
                <button className="btn-primary sm:col-span-2 inline-flex justify-center gap-2" onClick={sendOtp}><Phone size={18} /> Send OTP</button>
              </div>
            )}

            {bookingStep === 'otp' && (
              <div className="mt-4 space-y-3">
                {otpInfo?.mode === 'demo' ? (
                  <p className="rounded-xl border border-yellow-300/30 bg-yellow-300/10 p-3 font-bold text-yellow-100">Demo OTP for testing: <span className="text-2xl text-white">{otpInfo.code || DEMO_OTP}</span></p>
                ) : (
                  <p className="rounded-xl border border-emerald-300/30 bg-emerald-300/10 p-3 font-bold text-emerald-100">Real OTP provider active. Enter the OTP received on your phone/email.</p>
                )}
                <input className="input" value={enteredOtp} onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit OTP" />
                <div className="flex flex-wrap gap-3">
                  <button className="btn-primary inline-flex gap-2" onClick={verifyOtp}><LockKeyhole size={18} /> Verify OTP</button>
                  <button className="btn-soft" onClick={() => setEnteredOtp(otpInfo?.code || DEMO_OTP)}>Use Demo OTP</button>
                  <button className="btn-soft" onClick={sendOtp}>Resend OTP</button>
                </div>
              </div>
            )}

            {bookingStep === 'payment' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {['UPI', 'Card', 'Net banking'].map((method) => (
                  <button key={method} className={`rounded-2xl border p-4 text-left font-black ${account.paymentMethod === method ? 'border-emerald-300 bg-emerald-400/20 text-emerald-100' : 'border-slate-700 bg-slate-950/60 text-slate-200'}`} onClick={() => setAccount({ ...account, paymentMethod: method })}>
                    <CreditCard className="mb-2" />{method}
                  </button>
                ))}
                <div className="sm:col-span-3 rounded-xl border border-red-400/30 bg-red-500/10 p-3 font-bold text-red-100">
                  Payment is disabled: license/API approval required. This screen proves the flow only; no fake payment, no fake ticket, no fake PNR.
                </div>
                <button className="btn-soft sm:col-span-3 inline-flex justify-center gap-2" onClick={copyProviderPacket}><ClipboardCopy size={18} /> Copy verified booking details</button>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-100">
          <h3 className="font-black">Booking license note</h3>
          <p className="mt-1">Direct in-app booking UI is included, but final ticket issuance is disabled until licensed provider/API approval.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {tatkalRules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </div>

        {notice && <p className="mt-4 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm font-bold text-emerald-100">{notice}</p>}

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-primary inline-flex items-center gap-2" onClick={handleSave}><Save size={18} />Save Plan</button>
          <button className="btn-danger inline-flex items-center gap-2" onClick={startInAppFlow}><ShoppingCart size={18} />Book inside app · Coming soon</button>
          <button className="btn-soft inline-flex items-center gap-2" onClick={copyProviderPacket}><ClipboardCopy size={18} />Copy provider-entry details</button>
          <button className="btn-soft inline-flex items-center gap-2" onClick={openPortal}><ExternalLink size={18} />Open official portal</button>
          <button className="btn-soft" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
