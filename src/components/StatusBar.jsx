import { Battery, PlugZap, Signal, WifiOff } from 'lucide-react'

export default function StatusBar({ status }) {
  const batteryText = status.batteryLevel === null ? 'Battery fallback' : `${status.batteryLevel}% ${status.charging ? 'Charging' : 'Battery'}`
  const networkText = status.online ? `${status.effectiveType || 'network'} / ${status.saveData ? 'Save data' : 'Online'}` : 'Offline'
  const low = status.recommendedMode === 'low-network'

  return (
    <div className={`border-b px-4 py-2 text-xs ${low ? 'border-red-500/30 bg-red-950/45 text-red-100' : 'border-cyan-500/20 bg-slate-950/80 text-cyan-100'}`}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
        <span className="badge"><Battery size={14} />{batteryText}</span>
        <span className="badge">{status.online ? <Signal size={14} /> : <WifiOff size={14} />}{networkText}</span>
        <span className="badge"><PlugZap size={14} />Auto: {status.online === false ? 'OFFLINE MODE' : status.recommendedMode}</span>
        {!status.supported.battery && <span className="text-slate-400">Battery API unsupported: manual mode still works.</span>}
        {status.online === false && <span className="font-black text-red-100">Internet dead: app is using offline data only.</span>}
      </div>
    </div>
  )
}
