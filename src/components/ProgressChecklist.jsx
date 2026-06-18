import { CheckCircle2, Circle } from 'lucide-react'
import { useMemo, useState } from 'react'

export default function ProgressChecklist({ steps = [], storageKey }) {
  const initial = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {}
    } catch {
      return {}
    }
  }, [storageKey])
  const [done, setDone] = useState(initial)
  const completed = Object.values(done).filter(Boolean).length

  function toggle(index) {
    const updated = { ...done, [index]: !done[index] }
    setDone(updated)
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify(updated))
  }

  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-black text-white">Interactive checklist</h3>
        <span className="badge">{completed} of {steps.length} completed</span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-slate-800">
        <div className="h-2 rounded-full bg-cyan-400" style={{ width: `${steps.length ? (completed / steps.length) * 100 : 0}%` }} />
      </div>
      <div className="mt-5 space-y-3">
        {steps.map((step, index) => (
          <button key={step} className="flex w-full items-start gap-3 rounded-2xl border border-slate-700/60 bg-slate-950/60 p-3 text-left text-sm text-slate-200" onClick={() => toggle(index)}>
            {done[index] ? <CheckCircle2 className="mt-0.5 shrink-0 text-cyan-300" size={19} /> : <Circle className="mt-0.5 shrink-0 text-slate-500" size={19} />}
            <span className={done[index] ? 'text-slate-400 line-through' : ''}>{step}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
