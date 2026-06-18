import { useState } from 'react'
import { ShieldCheck, ShoppingCart } from 'lucide-react'
import { bestRouteCombo, calculateRouteComboScore } from '../utils/scoring'
import { buildComboLegs, routeCombos } from '../data/transportData'

export default function BackupPlan({ plan, compact = false }) {
  const [bookingNotice, setBookingNotice] = useState('')
  const ranked = routeCombos
    .map((combo) => ({ ...combo, score: calculateRouteComboScore(combo, plan) }))
    .sort((a, b) => b.score - a.score)
  const primary = ranked.find((item) => item.label === (plan.routeCombo || bestRouteCombo(plan).label)) || ranked[0]
  const backups = ranked.filter((item) => item.label !== primary.label).slice(0, compact ? 1 : 2)

  return (
    <section className="glass rounded-3xl p-5" aria-labelledby="backup-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-cyan-200">Failure fallback</p>
          <h3 id="backup-title" className="text-2xl font-black text-white">Backup plan if first option fails</h3>
        </div>
        <span className="badge"><ShieldCheck size={14} /> Plan B ready</span>
      </div>
      <div className="mt-4 grid gap-3">
        {backups.map((combo, index) => {
          const legs = buildComboLegs(combo, plan)
          return (
            <article key={combo.label} className="rounded-2xl border border-slate-700/70 bg-slate-950/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-black text-white">Backup {index + 1}: {combo.label}</h4>
                <span className="rounded-full bg-lime-300 px-3 py-1 text-xs font-black text-slate-950">{combo.score}/100</span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{combo.note}</p>
              <div className="mt-3 space-y-2">
                {legs.map((leg) => (
                  <p key={`${combo.label}-${leg.leg}`} className="rounded-xl bg-slate-900/70 p-3 text-sm text-slate-300">
                    <b className="text-cyan-100">Leg {leg.leg} · {leg.mode}:</b> {leg.service} ({leg.code}) · {leg.depart} → {leg.arrive} · ₹{leg.fare}
                  </p>
                ))}
              </div>
              <button className="mt-3 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-black text-cyan-100 hover:bg-cyan-400/20" onClick={() => setBookingNotice(`Backup ${index + 1} booking is coming soon after licensed provider integration.`)}>
                <ShoppingCart className="mr-1 inline" size={14} /> Book backup option · coming soon
              </button>
            </article>
          )
        })}
      </div>
      {bookingNotice && <p className="mt-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-3 text-xs font-bold text-yellow-100">{bookingNotice}</p>}
    </section>
  )
}
