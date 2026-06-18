import { useMemo } from 'react'
import { Activity, AlertTriangle, BarChart3, Database, MapPinned, ShieldCheck } from 'lucide-react'
import { bookingFailureAnalysis, routeRisks } from '../data/analyticsData'
import { coverageNotice, demoRunningStatus, transportPlaces } from '../data/transportData'
import { getOfflinePack, getSavedPlans } from '../utils/storage'
import { calculatePlanQualityScore } from '../utils/scoring'

export default function AdminDashboard() {
  const analytics = useMemo(() => {
    const plans = getSavedPlans()
    const offline = getOfflinePack()
    const avgScore = plans.length
      ? Math.round(plans.reduce((sum, plan) => sum + calculatePlanQualityScore(plan), 0) / plans.length)
      : 78
    const emergencyPlans = plans.filter((plan) => plan.mode === 'emergency' || String(plan.ticketType || '').toLowerCase().includes('emergency')).length
    const trainServices = demoRunningStatus.Train.length
    const flightServices = demoRunningStatus.Flight.length
    const busServices = demoRunningStatus.Bus.length
    return [
      { label: 'Transport hubs indexed', value: transportPlaces.length, detail: 'Rail/airport/bus hub rows in offline dataset.', icon: MapPinned },
      { label: 'Offline services indexed', value: trainServices + flightServices + busServices, detail: `${trainServices} train · ${flightServices} flight · ${busServices} bus status rows.`, icon: Database },
      { label: 'Average plan score', value: `${avgScore}/100`, detail: plans.length ? 'Calculated from saved route quality.' : 'Fallback score until users save plans.', icon: BarChart3 },
      { label: 'Emergency route plans', value: emergencyPlans, detail: 'Saved urgent/Tatkal/urgent flight or bus plans.', icon: ShieldCheck },
      { label: 'Offline pack status', value: offline ? 'Ready' : 'Not generated', detail: offline ? `${offline.transportPlaces?.length || 0} hubs cached locally.` : 'Generate from Saved Plans page.', icon: Activity }
    ]
  }, [])

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <section>
        <span className="badge"><BarChart3 size={14} /> Local Analytics Simulation</span>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">Admin Dashboard</h1>
        <p className="mt-2 max-w-3xl text-slate-300">More accurate than a fixed mockup: this dashboard now reads saved plans, offline pack status, transport hub coverage and offline catalogue service rows from local data. It is still not a live backend.</p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-5">
        {analytics.map((metric) => {
          const Icon = metric.icon
          return (
            <div key={metric.label} className="glass rounded-3xl p-5">
              <Icon className="text-cyan-300" />
              <p className="mt-4 text-sm text-slate-400">{metric.label}</p>
              <p className="mt-2 text-3xl font-black text-white">{metric.value}</p>
              <p className="mt-2 text-sm text-slate-400">{metric.detail}</p>
            </div>
          )
        })}
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="glass rounded-3xl p-5">
          <h2 className="text-2xl font-black text-white">Coverage and accuracy policy</h2>
          <p className="mt-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-100">{coverageNotice}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {['Train', 'Flight', 'Bus'].map((mode) => (
              <div key={mode} className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-4">
                <h3 className="font-black text-white">{mode} status rows</h3>
                <p className="mt-2 text-3xl font-black text-cyan-200">{demoRunningStatus[mode].length}</p>
                <p className="mt-1 text-xs text-slate-500">Catalogue only. Replace with official API for production.</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl p-5">
          <h2 className="text-2xl font-black text-white">Top route risk</h2>
          <div className="mt-4 space-y-3">
            {routeRisks.map((row) => (
              <div key={row.route} className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between gap-3"><b className="text-white">{row.route}</b><span className="badge">{row.risk}</span></div>
                <p className="mt-2 text-sm text-slate-400">{row.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl p-5 lg:col-span-2">
          <h2 className="text-2xl font-black text-white">Booking failure analysis</h2>
          <p className="mt-1 text-sm text-slate-400">Offline dataset used to justify Tatkal/readiness checklist, backup plans and offline document vault.</p>
          <div className="mt-5 space-y-4">
            {bookingFailureAnalysis.map((row) => (
              <div key={row.cause}>
                <div className="mb-2 flex items-center justify-between text-sm"><span>{row.cause}</span><span>{row.percent}%</span></div>
                <div className="h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-cyan-400" style={{ width: `${row.percent}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-100">
            <AlertTriangle className="mb-2" /> Use Local Analytics Simulation or Local Analytics Simulation unless a real database/API is connected.
          </div>
        </div>
      </section>
    </main>
  )
}
