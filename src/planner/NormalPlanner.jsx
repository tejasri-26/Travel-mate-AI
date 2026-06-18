import { BarChart3, Leaf, RadioTower, Save, Ticket } from 'lucide-react'
import { savePlan } from '../utils/storage'
import PNRTracker from './PNRTracker'
import PricePredictor from './PricePredictor'
import CarbonCalculator from './CarbonCalculator'
import LiveStationDashboard from './LiveStationDashboard'
import TransportStatus from './TransportStatus'
import FlightInstructions from './FlightInstructions'
import RouteRecommender from '../components/RouteRecommender'
import RouteMap from '../components/RouteMap'
import TripComparison from '../components/TripComparison'
import ServiceOptionsBoard from '../components/ServiceOptionsBoard'
import BackupPlan from '../components/BackupPlan'
import { airlineRules, ticketTypes, transportModes, transportPlaces } from '../data/transportData'

function Field({ label, children }) {
  return <label className="block text-sm font-bold text-slate-300"><span className="mb-2 block">{label}</span>{children}</label>
}

const cityOptions = transportPlaces.map((item) => item.city)

function classOptions(mode) {
  if (mode === 'Flight') return ['Economy', 'Premium Economy', 'Business']
  if (mode === 'Bus') return ['Seater', 'Sleeper Bus', 'AC Bus', 'Non-AC Bus']
  return ['Sleeper', 'AC', 'Chair Car']
}

export default function NormalPlanner({ plan, update, onBook, toast }) {
  function handleSave() {
    savePlan({ ...plan, mode: 'normal' })
    toast('Normal route plan saved with quality score.')
  }

  function handleTransportChange(value) {
    const nextClass = value === 'Flight' ? 'Economy' : value === 'Bus' ? 'AC Bus' : 'Sleeper'
    update({ transportMode: value, classType: nextClass, ticketType: 'Normal', quota: 'Normal', routeCombo: `${value} only` })
  }

  function chooseCombo(combo) {
    update({ routeCombo: combo.label })
    toast(`Selected route combo: ${combo.label}`)
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
      <div className="glass rounded-3xl p-5 shadow-glow">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-cyan-200">Normal Mode · Train + Flight + Bus</p>
            <h2 className="text-2xl font-black text-white">Full route dashboard</h2>
          </div>
          <div className="rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-right" title="Travel Success Score: route completeness, budget, readiness, mode and backup quality.">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">Travel Success Score</p>
            <p className="text-xl font-black text-white">{plan.travelScore}/100</p>
          </div>
        </div>

        <datalist id="city-list">
          {cityOptions.map((city) => <option key={city} value={city} />)}
        </datalist>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="From city / hub"><input list="city-list" className="input" value={plan.from} onChange={(e) => update({ from: e.target.value })} /></Field>
          <Field label="To city / hub"><input list="city-list" className="input" value={plan.to} onChange={(e) => update({ to: e.target.value })} /></Field>
          <Field label="Transport method"><select className="input" value={plan.transportMode} onChange={(e) => handleTransportChange(e.target.value)}>{transportModes.map((mode) => <option key={mode}>{mode}</option>)}</select></Field>
          <Field label="Route combination"><input className="input" value={plan.routeCombo} onChange={(e) => update({ routeCombo: e.target.value })} /></Field>
          <Field label="Date"><input className="input" type="date" value={plan.date} onChange={(e) => update({ date: e.target.value })} /></Field>
          <Field label="Passengers"><input className="input" type="number" min="1" value={plan.passengers} onChange={(e) => update({ passengers: e.target.value })} /></Field>
          <Field label="Budget (₹)"><input className="input" type="number" value={plan.budget} onChange={(e) => update({ budget: e.target.value })} /></Field>
          <Field label="Class / cabin"><select className="input" value={plan.classType} onChange={(e) => update({ classType: e.target.value })}>{classOptions(plan.transportMode).map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Ticket type"><select className="input" value={plan.ticketType} onChange={(e) => update({ ticketType: e.target.value, quota: e.target.value })}>{(ticketTypes[plan.transportMode] || ['Normal']).map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Urgency"><select className="input" value={plan.urgency} onChange={(e) => update({ urgency: e.target.value })}><option>Normal</option><option>Emergency</option><option>Tatkal</option></select></Field>
          {plan.transportMode === 'Flight' && <Field label="Airline"><select className="input" value={plan.airline} onChange={(e) => update({ airline: e.target.value })}>{Object.keys(airlineRules).map((item) => <option key={item}>{item}</option>)}</select></Field>}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-primary inline-flex items-center gap-2" onClick={onBook}><Ticket size={18} />Find Tickets →</button>
          <button className="btn-soft inline-flex items-center gap-2" onClick={handleSave}><Save size={18} />Save Plan</button>
        </div>
      </div>

      <div className="grid gap-5">
        <RouteMap plan={plan} />
        <ServiceOptionsBoard plan={plan} />
        <TripComparison plan={plan} onChoose={chooseCombo} />
        <RouteRecommender plan={plan} onChoose={chooseCombo} />
        <BackupPlan plan={plan} />
        {plan.transportMode === 'Flight' && <FlightInstructions airline={plan.airline} />}
        <div className="grid gap-5 md:grid-cols-2">
          <PricePredictor plan={plan} icon={<BarChart3 size={20} />} />
          <CarbonCalculator plan={{ ...plan, mode: plan.transportMode }} icon={<Leaf size={20} />} />
          {plan.transportMode === 'Train' ? <PNRTracker /> : <TransportStatus mode={plan.transportMode} />}
          {plan.transportMode === 'Train' ? <LiveStationDashboard icon={<RadioTower size={20} />} /> : <TransportStatus mode="Train" />}
        </div>
      </div>
    </div>
  )
}
