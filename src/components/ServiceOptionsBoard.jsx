import { useState } from 'react'
import { Bus, Plane, RefreshCw, ShoppingCart, Train } from 'lucide-react'
import { getServiceOptions } from '../data/transportData'

const modeInfo = {
  trains: { title: 'All train options', icon: Train, color: 'text-cyan-200' },
  flights: { title: 'All flight options', icon: Plane, color: 'text-orange-200' },
  buses: { title: 'All bus options', icon: Bus, color: 'text-lime-200' }
}

function ServiceCard({ item, compact = false }) {
  const [showComingSoon, setShowComingSoon] = useState(false)
  return (
    <article className="rounded-2xl border border-slate-700/70 bg-slate-950/70 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-black text-white">{item.service}</h4>
          <p className="mt-1 text-xs text-slate-500">Service no/code: {item.code} · {item.status}</p>
        </div>
        <span className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-black text-slate-950">₹{item.fare}</span>
      </div>
      <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
        <p><b className="text-slate-100">From:</b> {item.from}</p>
        <p><b className="text-slate-100">To:</b> {item.to}</p>
        <p><b className="text-slate-100">Depart:</b> {item.depart}</p>
        <p><b className="text-slate-100">Arrive:</b> {item.arrive}</p>
        <p><b className="text-slate-100">Duration:</b> {item.duration}</p>
        <p><b className="text-slate-100">Reliability:</b> {item.reliability}/100</p>
      </div>
      {!compact && (
        <>
          <p className="mt-2 text-sm text-slate-400">Classes: {(item.classes || []).join(', ')}</p>
          <p className="mt-2 text-sm text-cyan-100/80">{item.note}</p>
        </>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-black text-cyan-100 hover:bg-cyan-400/20" onClick={() => setShowComingSoon(true)}>
          <ShoppingCart className="mr-1 inline" size={14} />In-app booking
        </button>
        <span className="rounded-xl border border-yellow-400/20 bg-yellow-400/10 px-3 py-2 text-xs font-black text-yellow-100">Coming soon · license required</span>
      </div>
      {showComingSoon && (
        <p className="mt-3 rounded-xl border border-yellow-400/20 bg-yellow-400/10 p-3 text-xs font-bold text-yellow-100">
          In-app booking is intentionally locked. It will open after IRCTC/airline/bus-provider license/API approval. No fake payment, fake PNR, or fake confirmed ticket is shown.
        </p>
      )}
    </article>
  )
}

export default function ServiceOptionsBoard({ plan, compact = false, focusMode = 'all' }) {
  const options = getServiceOptions(plan)
  const groups = [
    ['trains', options.trains],
    ['flights', options.flights],
    ['buses', options.buses]
  ].filter(([key]) => focusMode === 'all' || key === focusMode)

  return (
    <section className={`glass rounded-3xl p-5 ${compact ? 'text-sm' : ''}`} aria-labelledby="service-options-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-cyan-200">Search result style board</p>
          <h3 id="service-options-title" className="text-2xl font-black text-white">All available trains, flights and buses in offline catalogue</h3>
          <p className="mt-1 text-sm text-slate-400">Shows every service available in the local offline catalogue for this route. Exact live seats, fares and platform/gate data require licensed official APIs.</p>
        </div>
        <span className="badge"><RefreshCw size={14} /> Offline catalogue · verify official source</span>
      </div>
      <p className="mt-4 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-3 text-xs font-bold text-yellow-100">{options.notice}</p>

      <div className="mt-5 grid gap-5">
        {groups.map(([key, services]) => {
          const Info = modeInfo[key]
          const Icon = Info.icon
          return (
            <div key={key}>
              <h4 className={`mb-3 flex items-center gap-2 text-lg font-black ${Info.color}`}><Icon size={20} />{Info.title} · {services.length}</h4>
              <div className="grid gap-3 lg:grid-cols-2">
                {services.map((item) => <ServiceCard key={`${key}-${item.code}`} item={item} compact={compact} />)}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
