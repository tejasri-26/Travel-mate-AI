import { RotateCcw, Save, Ticket, WifiOff } from 'lucide-react'
import { savePlan } from '../utils/storage'
import { ticketTypes, transportModes, transportPlaces } from '../data/transportData'
import ServiceOptionsBoard from '../components/ServiceOptionsBoard'
import BackupPlan from '../components/BackupPlan'
import RouteRecommender from '../components/RouteRecommender'

function Field({ label, children }) {
  return <label className="block text-sm font-bold text-lime-100"><span className="mb-2 block">{label}</span>{children}</label>
}

const cityOptions = transportPlaces.map((item) => item.city)

export default function LowNetworkPlanner({ plan, update, onBook, toast }) {
  function handleSave() {
    savePlan({ ...plan, mode: 'low-network' })
    toast('Low-network plan saved with quality score.')
  }

  function chooseCombo(combo) {
    update({ routeCombo: combo.label })
    toast(`Selected low-data route combo: ${combo.label}`)
  }

  function handleTransportChange(value) {
    const nextClass = value === 'Flight' ? 'Economy' : value === 'Bus' ? 'AC Bus' : 'Sleeper'
    update({ transportMode: value, classType: nextClass, ticketType: 'Normal', quota: 'Normal', routeCombo: `${value} only` })
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="low-glass rounded-3xl p-5">
        <span className="badge border-lime-400/30 bg-lime-400/10 text-lime-100"><WifiOff size={14} /> Low Network / Battery Saver Mode</span>
        <h2 className="mt-4 text-3xl font-black text-white">Compact offline-friendly planner</h2>
        <p className="mt-2 text-sm text-lime-100/85">Minimal train/flight/bus fields only. Heavy dashboards and auto-refresh are disabled.</p>

        <datalist id="low-city-list">
          {cityOptions.map((city) => <option key={city} value={city} />)}
        </datalist>

        <div className="mt-5 grid gap-4">
          <Field label="From"><input list="low-city-list" className="input" value={plan.from} onChange={(e) => update({ from: e.target.value })} /></Field>
          <Field label="To"><input list="low-city-list" className="input" value={plan.to} onChange={(e) => update({ to: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Transport"><select className="input" value={plan.transportMode} onChange={(e) => handleTransportChange(e.target.value)}>{transportModes.map((mode) => <option key={mode}>{mode}</option>)}</select></Field>
            <Field label="Passengers"><input className="input" type="number" min="1" value={plan.passengers} onChange={(e) => update({ passengers: e.target.value })} /></Field>
            <Field label="Ticket"><select className="input" value={plan.ticketType} onChange={(e) => update({ ticketType: e.target.value, quota: e.target.value })}>{(ticketTypes[plan.transportMode] || ['Normal']).map((item) => <option key={item}>{item}</option>)}</select></Field>
          </div>
          <Field label="Class / cabin"><input className="input" value={plan.classType} onChange={(e) => update({ classType: e.target.value })} /></Field>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-low inline-flex items-center gap-2" onClick={onBook}><Ticket size={18} />Low-Data View Options →</button>
          <button className="btn-soft inline-flex items-center gap-2" onClick={handleSave}><Save size={18} />Save Route</button>
        </div>
      </div>

      <div className="grid gap-4">
        <ServiceOptionsBoard plan={plan} compact focusMode={plan.transportMode === 'Train' ? 'trains' : plan.transportMode === 'Flight' ? 'flights' : 'buses'} />
        <RouteRecommender plan={plan} onChoose={chooseCombo} />
        <BackupPlan plan={plan} compact />
        <div className="low-glass rounded-3xl p-5">
          <h3 className="text-2xl font-black text-white">What stays available</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ['Saved routes', 'Open train/flight/bus route details without live dashboards.'],
              ['Document metadata', 'Important document list stays visible in Safety Mode local vault.'],
              ['Emergency numbers', 'Call/copy numbers from local data.'],
              ['Emergency phrases', 'Short multilingual phrases for urgent help.']
            ].map(([title, text]) => (
              <div key={title} className="rounded-2xl border border-lime-400/20 bg-slate-950/70 p-4">
                <h4 className="font-black text-lime-100">{title}</h4>
                <p className="mt-1 text-sm text-slate-300">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-yellow-400/20 bg-yellow-400/10 p-5 text-sm text-yellow-100">
          <h3 className="text-lg font-black">Disabled in this mode</h3>
          <p className="mt-2">Charts, auto-refresh, live status cards, heavy dashboards and decorative animations are disabled. Saved routes, service options, emergency data, phrases and document metadata continue from localStorage/service worker after first visit.</p>
          <button className="btn-soft mt-4 inline-flex items-center gap-2" onClick={() => window.location.reload()}><RotateCcw size={18} />Retry connection</button>
        </div>
      </div>
    </div>
  )
}
