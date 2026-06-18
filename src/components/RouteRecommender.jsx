import { useMemo, useState } from 'react'
import { CheckCircle2, GitBranch, MapPin, Sparkles } from 'lucide-react'
import { buildComboLegAlternatives, buildComboLegs, findTransportPlace, routeCombos } from '../data/transportData'
import { calculateRouteComboScore } from '../utils/scoring'

function totalFare(legs = []) {
  return legs.reduce((sum, leg) => sum + Number(leg.fare || 0), 0)
}

function avgReliability(legs = []) {
  if (!legs.length) return 0
  return Math.round(legs.reduce((sum, leg) => sum + Number(leg.reliability || 0), 0) / legs.length)
}

function rankCombos(plan) {
  return routeCombos
    .map((combo) => {
      const legs = buildComboLegs(combo, plan)
      const fare = totalFare(legs)
      const reliability = avgReliability(legs)
      const budget = Number(plan.budget || 0)
      const budgetFit = budget ? Math.max(0, Math.min(100, Math.round((budget / Math.max(fare, 1)) * 100))) : 70
      const score = Math.round((calculateRouteComboScore(combo, plan) * 0.45) + (reliability * 0.35) + (budgetFit * 0.2))
      return { ...combo, score: Math.min(100, score), legs, fare, reliability, alternatives: buildComboLegAlternatives(combo, plan) }
    })
    .sort((a, b) => b.score - a.score)
}

function ServiceMiniRow({ item }) {
  const [notice, setNotice] = useState(false)
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-950/70 p-3 text-xs text-slate-300">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-black text-white">{item.service}</p>
        <span className="rounded-full bg-slate-800 px-2 py-1 font-black text-cyan-100">₹{item.fare}</span>
      </div>
      <p className="mt-1">No/Code: <b className="text-slate-100">{item.code}</b> · {item.depart} → {item.arrive} · {item.duration}</p>
      <p className="mt-1 text-slate-400">{item.from} → {item.to}</p>
      <p className="mt-1 text-yellow-100/80">{item.status}</p>
      <button className="mt-3 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 font-black text-cyan-100 hover:bg-cyan-400/20" onClick={() => setNotice(true)}>
        Book this option · coming soon
      </button>
      {notice && <p className="mt-2 rounded-lg border border-yellow-400/20 bg-yellow-400/10 p-2 font-bold text-yellow-100">Licensed booking interface ready; payment/ticket issue opens after provider approval.</p>}
    </div>
  )
}

export default function RouteRecommender({ plan, onChoose }) {
  const [permission, setPermission] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const ranked = useMemo(() => rankCombos(plan), [plan])
  const visible = ranked.slice(0, permission ? 6 : 4)
  const best = ranked[0]

  const fromMatch = findTransportPlace(plan.from)
  const toMatch = findTransportPlace(plan.to)

  function chooseCombo(combo) {
    onChoose?.(combo)
    setExpanded(combo.label)
  }

  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-cyan-200">Multi-transport recommendation</p>
          <h3 className="text-2xl font-black text-white">Exact services inside each route box</h3>
          <p className="mt-1 text-sm text-slate-400">Each option shows the exact train/bus/flight catalogue service and provider code, timing, price, and backup legs.</p>
        </div>
        <GitBranch className="text-cyan-300" />
      </div>

      <div className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm text-amber-100">
        {!permission ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p><b>Can I suggest the best optimized route?</b> I will compare fare, reliability, transfer risk, emergency fit, and backup strength before choosing one.</p>
            <button className="btn-primary inline-flex items-center gap-2" onClick={() => setPermission(true)}><Sparkles size={16} />Yes, suggest best one</button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p><b>Optimized suggestion:</b> {best.label} · ₹{best.fare} · reliability {best.reliability}/100 · score {best.score}/100.</p>
            <button className="btn-primary inline-flex items-center gap-2" onClick={() => chooseCombo(best)}><CheckCircle2 size={16} />Use optimized route</button>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-3">
        {visible.map((combo, index) => (
          <article key={combo.label} className={`rounded-2xl border p-4 text-left ${permission && index === 0 ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-slate-700/70 bg-slate-950/60'}`}>
            <button className="w-full text-left" onClick={() => chooseCombo(combo)}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-black text-white">#{index + 1} {combo.label}</h4>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-cyan-400 px-3 py-1 text-sm font-black text-slate-950">{combo.score}/100</span>
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-sm font-black text-slate-100">₹{combo.fare}</span>
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-300">{combo.note}</p>
            </button>

            <div className="mt-3 space-y-2">
              {combo.legs.map((leg) => (
                <p key={`${combo.label}-${leg.leg}`} className="rounded-xl bg-slate-900/80 p-3 text-sm text-slate-300">
                  <b className="text-cyan-100">Leg {leg.leg} · {leg.mode}:</b> {leg.service} ({leg.code}) · {leg.depart} → {leg.arrive} · ₹{leg.fare} · reliability {leg.reliability}/100 · {leg.status}
                </p>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-black text-cyan-100 hover:bg-cyan-400/20" onClick={() => chooseCombo(combo)}>Book full route · coming soon</button>
            </div>

            <div className="mt-3">
              <button className="text-xs font-black text-cyan-200 underline decoration-cyan-400/40" onClick={() => setExpanded(expanded === combo.label ? null : combo.label)}>
                {expanded === combo.label ? 'Hide all available services for this route' : 'Show all available trains/flights/buses for this route'}
              </button>
              {expanded === combo.label && (
                <div className="mt-3 grid gap-3">
                  {combo.alternatives.map((legGroup) => (
                    <div key={`${combo.label}-alt-${legGroup.leg}`} className="rounded-2xl border border-slate-700/70 bg-slate-950/50 p-3">
                      <p className="mb-2 text-sm font-black text-cyan-100">Leg {legGroup.leg} · {legGroup.mode} options</p>
                      <div className="grid gap-2 lg:grid-cols-2">
                        {legGroup.services.map((service) => <ServiceMiniRow key={`${combo.label}-${legGroup.leg}-${service.code}`} item={service} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-3 text-xs text-slate-500">Speed {combo.speed} · Cost {combo.cost} · Reliability {combo.reliability} · Emergency fit {combo.emergencyFit}</p>
          </article>
        ))}
      </div>
      {(fromMatch || toMatch) && (
        <div className="mt-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
          <h4 className="font-black"><MapPin className="mr-1 inline" size={16} />Known transport hubs</h4>
          {fromMatch && <p className="mt-2"><b>From {fromMatch.city}:</b> {fromMatch.train} · {fromMatch.airport} · {fromMatch.bus}</p>}
          {toMatch && <p className="mt-1"><b>To {toMatch.city}:</b> {toMatch.train} · {toMatch.airport} · {toMatch.bus}</p>}
        </div>
      )}
    </div>
  )
}
