import { useMemo, useState } from 'react'
import { BrainCircuit, Save, ShieldCheck, Ticket } from 'lucide-react'
import BookingModal from '../components/BookingModal'
import { transportComparison } from '../data/journeyData'
import { calculateTravelScore } from '../utils/scoring'
import { savePlan } from '../utils/storage'

export default function AnalyzeJourney({ toast }) {
  const [plan, setPlan] = useState({ from: 'Hyderabad', to: 'Delhi', date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), quota: 'Tatkal', classType: 'Sleeper', passengers: 1, budget: 1500, readinessScore: 80, mode: 'emergency' })
  const [bookingOpen, setBookingOpen] = useState(false)
  const scores = useMemo(() => ({
    travel: calculateTravelScore(plan),
    tatkal: plan.quota === 'Tatkal' ? Math.max(70, plan.readinessScore) : 52,
    emergency: 88,
    bookingChance: plan.readinessScore >= 80 ? 'Good preparation' : 'Needs checklist work'
  }), [plan])

  function update(fields) {
    setPlan((old) => ({ ...old, ...fields }))
  }

  function saveBest() {
    savePlan({ ...plan, readinessScore: scores.tatkal, mode: 'emergency' })
    toast('Best route saved.')
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="badge"><BrainCircuit size={14} /> Local Analytics Simulation Active</span>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">Analyze Journey</h1>
          <p className="mt-2 max-w-2xl text-slate-300">Honest simulated dashboard: travel score, Tatkal readiness, emergency readiness, transport comparison and route risk.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="btn-soft inline-flex items-center gap-2" onClick={saveBest}><Save size={18} />Save Best Route</button>
          <button className="btn-primary inline-flex items-center gap-2" onClick={() => setBookingOpen(true)}><Ticket size={18} />Book Best Route</button>
        </div>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="glass rounded-3xl p-5">
          <h2 className="text-2xl font-black text-white">Journey input</h2>
          <div className="mt-5 grid gap-4">
            <input className="input" value={plan.from} onChange={(e) => update({ from: e.target.value })} placeholder="From" />
            <input className="input" value={plan.to} onChange={(e) => update({ to: e.target.value })} placeholder="To" />
            <input className="input" type="date" value={plan.date} onChange={(e) => update({ date: e.target.value })} />
            <select className="input" value={plan.quota} onChange={(e) => update({ quota: e.target.value })}><option>General</option><option>Tatkal</option></select>
            <select className="input" value={plan.classType} onChange={(e) => update({ classType: e.target.value })}><option>Sleeper</option><option>AC</option><option>Chair Car</option></select>
          </div>
          <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
            <ShieldCheck className="mb-2" /> Recommended route is based on local route scoring, not a live railway database.
          </div>
        </div>

        <div className="grid gap-5">
          <div className="grid gap-4 md:grid-cols-4">
            {[
              ['Travel Score', `${scores.travel}/100`],
              ['Tatkal Score', `${scores.tatkal}/100`],
              ['Emergency Ready', `${scores.emergency}/100`],
              ['Booking Chance', scores.bookingChance]
            ].map(([label, value]) => (
              <div key={label} className="glass rounded-3xl p-5">
                <p className="text-sm text-slate-400">{label}</p>
                <p className="mt-3 text-2xl font-black text-white">{value}</p>
              </div>
            ))}
          </div>

          <div className="glass rounded-3xl p-5">
            <h2 className="text-2xl font-black text-white">Transport comparison</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="text-slate-400"><tr className="border-b border-slate-700"><th className="py-3">Mode</th><th>Reliability</th><th>Cost</th><th>Emergency fit</th><th>Note</th></tr></thead>
                <tbody>{transportComparison.map((row) => <tr key={row.mode} className="border-b border-slate-800 text-slate-200"><td className="py-3 font-bold">{row.mode}</td><td>{row.reliability}/100</td><td>{row.cost}</td><td>{row.emergencyFit}</td><td>{row.note}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} plan={{ ...plan, readinessScore: scores.tatkal }} mode="emergency" onSaved={() => toast('Best route saved from booking modal.')} />
    </main>
  )
}
