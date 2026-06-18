import { useState } from 'react'
import { AlertTriangle, BadgeCheck, CreditCard, Fingerprint, PhoneCall, Route, Save, Ticket } from 'lucide-react'
import { savePlan } from '../utils/storage'
import { calculateTatkalReadiness } from '../utils/scoring'
import { tatkalRules } from '../data/journeyData'
import { airlineRules, transportModes, transportPlaces } from '../data/transportData'
import FlightInstructions from './FlightInstructions'
import TransportStatus from './TransportStatus'
import ServiceOptionsBoard from '../components/ServiceOptionsBoard'
import BackupPlan from '../components/BackupPlan'
import RouteRecommender from '../components/RouteRecommender'
import TatkalEmergencyTimer from '../components/TatkalEmergencyTimer'

function Field({ label, children }) {
  return <label className="block text-sm font-bold text-red-100"><span className="mb-2 block">{label}</span>{children}</label>
}

const cityOptions = transportPlaces.map((item) => item.city)

function emergencyTicketLabel(mode) {
  if (mode === 'Train') return 'Tatkal / Emergency'
  if (mode === 'Flight') return 'Emergency / Urgent Flight'
  return 'Emergency / Urgent Bus'
}

function classOptions(mode) {
  if (mode === 'Flight') return ['Economy', 'Premium Economy', 'Business']
  if (mode === 'Bus') return ['Seater', 'Sleeper Bus', 'AC Bus', 'Non-AC Bus']
  return ['Sleeper', 'AC', 'Chair Car']
}

export default function EmergencyTatkalPlanner({ plan, update, onBook, toast }) {
  const [ready, setReady] = useState({
    passengerDetails: false,
    idProof: false,
    otpReady: false,
    paymentReady: false,
    backupRoute: false,
    correctTiming: false
  })
  const readinessScore = calculateTatkalReadiness(ready)
  const urgentPlan = { ...plan, ticketType: emergencyTicketLabel(plan.transportMode), quota: emergencyTicketLabel(plan.transportMode), urgency: 'Emergency', readinessScore }

  function toggle(key) {
    const updated = { ...ready, [key]: !ready[key] }
    setReady(updated)
    update({ readinessScore: calculateTatkalReadiness(updated), ticketType: emergencyTicketLabel(plan.transportMode), quota: emergencyTicketLabel(plan.transportMode), urgency: 'Emergency' })
  }

  function handleSave() {
    savePlan({ ...urgentPlan, mode: 'emergency' })
    toast('Emergency ticket plan saved.')
  }

  function chooseCombo(combo) {
    update({ routeCombo: combo.label })
    toast(`Selected emergency route combo: ${combo.label}`)
  }

  function handleTransportChange(value) {
    const nextClass = value === 'Flight' ? 'Economy' : value === 'Bus' ? 'AC Bus' : 'Sleeper'
    update({ transportMode: value, classType: nextClass, ticketType: emergencyTicketLabel(value), quota: emergencyTicketLabel(value), urgency: 'Emergency', routeCombo: `${value} only` })
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="danger-glass rounded-3xl p-5 shadow-danger">
        <span className="badge border-red-400/30 bg-red-400/10 text-red-100"><AlertTriangle size={14} /> Emergency Mode · Emergency tickets only</span>
        <h2 className="mt-4 text-3xl font-black text-white">Urgent ticket readiness</h2>
        <p className="mt-2 text-sm text-red-100/85">This mode is only for emergency travel preparation: Train Tatkal, urgent flight, or urgent bus. Normal tickets belong in Normal Mode.</p>

        <datalist id="emergency-city-list">
          {cityOptions.map((city) => <option key={city} value={city} />)}
        </datalist>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="From"><input list="emergency-city-list" className="input" value={plan.from} onChange={(e) => update({ from: e.target.value })} /></Field>
          <Field label="To"><input list="emergency-city-list" className="input" value={plan.to} onChange={(e) => update({ to: e.target.value })} /></Field>
          <Field label="Transport"><select className="input" value={plan.transportMode} onChange={(e) => handleTransportChange(e.target.value)}>{transportModes.map((mode) => <option key={mode}>{mode}</option>)}</select></Field>
          <Field label="Date"><input className="input" type="date" value={plan.date} onChange={(e) => update({ date: e.target.value })} /></Field>
          <Field label="Class / cabin"><select className="input" value={plan.classType} onChange={(e) => update({ classType: e.target.value })}>{classOptions(plan.transportMode).map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Ticket type"><input className="input" value={emergencyTicketLabel(plan.transportMode)} readOnly /></Field>
          <Field label="Passengers"><input className="input" type="number" min="1" value={plan.passengers} onChange={(e) => update({ passengers: e.target.value })} /></Field>
          {plan.transportMode === 'Flight' && <Field label="Airline"><select className="input" value={plan.airline} onChange={(e) => update({ airline: e.target.value })}>{Object.keys(airlineRules).map((item) => <option key={item}>{item}</option>)}</select></Field>}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-danger inline-flex items-center gap-2" onClick={onBook}><Ticket size={18} />Prepare Emergency Options →</button>
          <button className="btn-soft inline-flex items-center gap-2" onClick={handleSave}><Save size={18} />Save Urgent Plan</button>
        </div>
      </div>

      <div className="grid gap-5">
        <TatkalEmergencyTimer classType={plan.classType} />

        <div className="danger-glass rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-2xl font-black text-white">Emergency readiness score</h3>
            <span className="rounded-full bg-red-500 px-4 py-2 font-black text-white">{readinessScore}%</span>
          </div>
          <div className="mt-4 h-2 rounded-full bg-red-950"><div className="h-2 rounded-full bg-orange-400" style={{ width: `${readinessScore}%` }} /></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ['passengerDetails', 'Passenger details saved', BadgeCheck],
              ['idProof', 'ID proof ready', Fingerprint],
              ['otpReady', 'OTP phone active', PhoneCall],
              ['paymentReady', 'Payment method ready', CreditCard],
              ['backupRoute', 'Backup route selected', Route],
              ['correctTiming', 'Timing/window known', AlertTriangle]
            ].map(([key, label, Icon]) => (
              <button key={key} onClick={() => toggle(key)} className={`rounded-2xl border p-4 text-left text-sm font-bold ${ready[key] ? 'border-orange-300 bg-orange-400/20 text-orange-100' : 'border-red-400/20 bg-red-950/50 text-red-100/80'}`}>
                <Icon className="mb-3" size={20} />{label}
              </button>
            ))}
          </div>
        </div>

        <ServiceOptionsBoard plan={urgentPlan} compact focusMode={plan.transportMode === 'Train' ? 'trains' : plan.transportMode === 'Flight' ? 'flights' : 'buses'} />
        <RouteRecommender plan={urgentPlan} onChoose={chooseCombo} />
        <BackupPlan plan={urgentPlan} compact />
        {plan.transportMode === 'Flight' && <FlightInstructions airline={plan.airline} />}
        <TransportStatus mode={plan.transportMode} />


        <div className="rounded-3xl border border-red-400/25 bg-red-500/10 p-5 text-sm text-red-50">
          <h3 className="text-lg font-black text-white">If Tatkal / urgent ticket fails</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              'Try backup train or nearby station immediately.',
              'Switch to train + bus or flight + train emergency route.',
              'Copy prepared details and use official provider portal.',
              'Save emergency plan and share route with family/contact.',
              'Use offline pack if network becomes weak during checkout.',
              'Do not retry payment blindly; check bank/UPI status first.'
            ].map((step) => <div key={step} className="rounded-2xl border border-red-200/20 bg-slate-950/60 p-3 font-bold">{step}</div>)}
          </div>
        </div>

        <div className="rounded-3xl border border-yellow-400/20 bg-yellow-400/10 p-5 text-sm text-yellow-100">
          <h3 className="text-lg font-black">Emergency ticket guidance</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {tatkalRules.map((rule) => <li key={rule}>{rule}</li>)}
            <li>Flight and bus urgent booking is preparation/showcase only; complete live purchase on official provider portal.</li>
            <li>Do not show fake PNR, fake payment or fake confirmation.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
