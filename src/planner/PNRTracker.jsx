import { Search } from 'lucide-react'
import { useState } from 'react'

export default function PNRTracker() {
  const [pnr, setPnr] = useState('')
  const valid = pnr.trim().length >= 8
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <Search className="text-cyan-300" />
        <span className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs font-black text-yellow-100">Catalogue only · no live PNR lookup</span>
      </div>
      <h3 className="mt-3 text-xl font-black text-white">PNR Tracker</h3>
      <p className="mt-1 text-sm text-slate-400">Validates format only. Live PNR needs authorized railway API access.</p>
      <input className="input mt-4" placeholder="Enter PNR" value={pnr} onChange={(e) => setPnr(e.target.value)} />
      <p className={`mt-3 text-sm ${valid ? 'text-cyan-200' : 'text-slate-500'}`}>{valid ? 'Format accepted. Live lookup requires authorized API.' : 'Enter at least 8 characters.'}</p>
    </div>
  )
}
