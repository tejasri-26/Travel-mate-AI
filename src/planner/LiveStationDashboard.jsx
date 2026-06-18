export default function LiveStationDashboard({ icon }) {
  return (
    <div className="glass rounded-3xl p-5">
      <span className="text-cyan-300">{icon}</span>
      <h3 className="mt-3 text-xl font-black text-white">Live Station Dashboard</h3>
      <p className="mt-1 text-sm text-slate-400">Offline station cards. Connect a real transport API for live updates.</p>
      <div className="mt-4 space-y-3">
        {[
          ['New Delhi', 'High load', '3 trains waiting'],
          ['Secunderabad', 'Medium load', '2 delayed trains'],
          ['Vijayawada', 'Normal', 'On-time corridor']
        ].map(([name, load, note]) => (
          <div key={name} className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-3 text-sm">
            <div className="flex items-center justify-between"><b>{name}</b><span className="text-cyan-200">{load}</span></div>
            <p className="mt-1 text-slate-400">{note}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
