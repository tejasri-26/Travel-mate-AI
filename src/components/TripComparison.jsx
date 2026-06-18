import { Radar, Trophy } from 'lucide-react'
import { buildComboLegs, routeCombos } from '../data/transportData'
import { calculateRouteComboScore } from '../utils/scoring'

function axisPoint(index, value, size = 150) {
  const center = size / 2
  const radius = (value / 100) * 58
  const angle = (-90 + index * 90) * (Math.PI / 180)
  return [center + radius * Math.cos(angle), center + radius * Math.sin(angle)]
}

function polygonPoints(combo) {
  return [combo.speed, combo.cost, combo.reliability, combo.emergencyFit]
    .map((value, index) => axisPoint(index, value).join(','))
    .join(' ')
}

function RadarChart({ combo }) {
  const labels = ['Speed', 'Cost', 'Reliability', 'Emergency']
  return (
    <svg viewBox="0 0 150 150" className="h-36 w-36" role="img" aria-label={`Radar chart for ${combo.label}`}>
      {[25, 50, 75, 100].map((value) => (
        <polygon key={value} points={[0, 1, 2, 3].map((index) => axisPoint(index, value).join(',')).join(' ')} fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
      ))}
      {[0, 1, 2, 3].map((index) => (
        <line key={index} x1="75" y1="75" x2={axisPoint(index, 100)[0]} y2={axisPoint(index, 100)[1]} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
      ))}
      <polygon points={polygonPoints(combo)} fill="rgba(34,211,238,0.25)" stroke="rgb(34,211,238)" strokeWidth="2" />
      {labels.map((label, index) => {
        const [x, y] = axisPoint(index, 112)
        return <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="rgb(203,213,225)">{label}</text>
      })}
    </svg>
  )
}

export default function TripComparison({ plan, onChoose }) {
  const top = routeCombos
    .map((combo) => ({ ...combo, score: calculateRouteComboScore(combo, plan), legs: buildComboLegs(combo, plan) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-cyan-200">Trip comparison mode</p>
          <h3 className="text-2xl font-black text-white">Compare top route options</h3>
        </div>
        <span className="badge"><Radar size={14} /> Speed · Cost · Reliability · Emergency fit</span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {top.map((combo, index) => (
          <button key={combo.label} onClick={() => onChoose?.(combo)} className="rounded-3xl border border-slate-700/70 bg-slate-950/60 p-4 text-left hover:border-cyan-400/50">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Option {index + 1}</p>
                <h4 className="mt-1 text-lg font-black text-white">{combo.label}</h4>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-black ${index === 0 ? 'bg-yellow-300 text-slate-950' : 'bg-cyan-400 text-slate-950'}`}>{combo.score}</span>
            </div>
            <div className="mt-3 flex justify-center"><RadarChart combo={combo} /></div>
            <p className="text-sm text-slate-300">{combo.note}</p>
            <div className="mt-3 space-y-2">
              {combo.legs.map((leg) => (
                <p key={`${combo.label}-${leg.leg}`} className="rounded-xl bg-slate-900/80 p-2 text-xs text-slate-300">
                  <b className="text-cyan-100">{leg.mode}:</b> {leg.service}
                </p>
              ))}
            </div>
            {index === 0 && <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-yellow-300/15 px-3 py-1 text-xs font-black text-yellow-100"><Trophy size={13} /> Best current fit</p>}
          </button>
        ))}
      </div>
    </div>
  )
}
