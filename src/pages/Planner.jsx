import { useEffect, useMemo, useState } from 'react'
import BookingModal from '../components/BookingModal'
import NormalPlanner from '../planner/NormalPlanner'
import EmergencyTatkalPlanner from '../planner/EmergencyTatkalPlanner'
import LowNetworkPlanner from '../planner/LowNetworkPlanner'
import { consumeLoadedPlan } from '../utils/storage'
import { calculateTravelScore } from '../utils/scoring'
import AICopilotChat from '../components/AICopilotChat'

const basePlan = {
  from: 'Hyderabad',
  to: 'Delhi',
  transportMode: 'Train',
  routeCombo: 'Train only',
  airline: 'Indigo',
  date: new Date().toISOString().slice(0, 10),
  ticketType: 'Normal',
  quota: 'Normal',
  classType: 'Sleeper',
  passengers: 1,
  budget: 1500,
  urgency: 'Normal',
  readinessScore: 0
}

export default function Planner({ status, toast }) {
  const [manualMode, setManualMode] = useState('auto')
  const [plan, setPlan] = useState(basePlan)
  const [bookingOpen, setBookingOpen] = useState(false)

  useEffect(() => {
    const loaded = consumeLoadedPlan()
    if (loaded) {
      setPlan((old) => ({ ...old, ...loaded }))
      if (loaded.mode) setManualMode(loaded.mode)
      toast('Loaded saved plan into planner.')
    }
  }, [toast])

  const forcedOffline = status.online === false
  const mode = forcedOffline ? 'low-network' : (manualMode === 'auto' ? status.recommendedMode : manualMode)
  const enrichedPlan = useMemo(() => ({
    ...plan,
    mode,
    readinessScore: plan.readinessScore || 0,
    travelScore: calculateTravelScore({ ...plan, mode })
  }), [plan, mode])

  function update(fields) {
    setPlan((old) => ({ ...old, ...fields }))
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="badge">Auto-detected: {forcedOffline ? 'offline → low-network' : status.recommendedMode}</span>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">Journey Planner</h1>
          <p className="mt-2 max-w-3xl text-slate-300">Plan train, flight and bus journeys. If internet/mobile data dies, this page automatically shifts to Low Network mode and uses saved plans, offline pack and local route snapshots.</p>
        </div>
        <div className="glass rounded-2xl p-2">
          {[
            ['auto', 'Auto'],
            ['normal', 'Normal tickets'],
            ['emergency', 'Emergency tickets only'],
            ['low-network', 'Low Signal']
          ].map(([value, label]) => {
            const active = manualMode === value
            const emergencyTab = value === 'emergency'
            return (
              <button
                key={value}
                className={`rounded-xl px-3 py-2 text-sm font-bold ${
                  active
                    ? emergencyTab ? 'bg-red-500 text-white shadow-danger' : 'bg-cyan-400 text-slate-950'
                    : emergencyTab ? 'border border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20' : 'text-slate-300 hover:bg-slate-800'
                }`}
                onClick={() => !forcedOffline && setManualMode(value)}
                disabled={forcedOffline && value !== 'low-network'}
              >
                {forcedOffline && value === 'low-network' ? 'Offline Mode Active' : label}
              </button>
            )
          })}
        </div>
      </section>

      {forcedOffline && (
        <div className="mt-6 rounded-3xl border border-red-400/30 bg-red-500/10 p-5 text-red-50">
          <h2 className="text-xl font-black">Automatic Offline Shift Enabled</h2>
          <p className="mt-2 text-sm text-red-100/90">Network is unavailable, so Normal and Emergency live panels are locked. The planner is now using compact offline fields, saved route snapshots, emergency data, and localStorage only.</p>
        </div>
      )}

      <section className="mt-8">
        {mode === 'emergency' ? (
          <EmergencyTatkalPlanner plan={enrichedPlan} update={update} onBook={() => setBookingOpen(true)} toast={toast} />
        ) : mode === 'low-network' ? (
          <LowNetworkPlanner plan={enrichedPlan} update={update} onBook={() => setBookingOpen(true)} toast={toast} />
        ) : (
          <NormalPlanner plan={enrichedPlan} update={update} onBook={() => setBookingOpen(true)} toast={toast} />
        )}
      </section>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} plan={enrichedPlan} mode={mode} onSaved={() => toast('Plan saved. Open Saved Plans to see plan quality score.')} />
      <AICopilotChat plan={enrichedPlan} update={update} setManualMode={setManualMode} toast={toast} />
    </main>
  )
}
