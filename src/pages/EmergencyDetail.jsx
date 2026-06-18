import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, Phone } from 'lucide-react'
import ProgressChecklist from '../components/ProgressChecklist'
import { emergencyFlows } from '../data/emergencyData'
import { phraseTranslations } from '../data/languageData'

export default function EmergencyDetail({ toast }) {
  const { id } = useParams()
  const flow = emergencyFlows[id]

  if (!flow) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/safety" className="btn-soft inline-flex items-center gap-2"><ArrowLeft size={16} />Back to Safety Mode</Link>
        <h1 className="mt-6 text-3xl font-black text-white">Emergency flow not found</h1>
      </main>
    )
  }

  async function copy(text) {
    await navigator.clipboard.writeText(text)
    toast(`Copied: ${text}`)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/safety" className="btn-soft inline-flex items-center gap-2"><ArrowLeft size={16} />Back to Safety Mode</Link>
      <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-3xl p-6">
          <span className="badge">Country context: India · Verify before production</span>
          <div className={`mt-5 h-16 w-16 rounded-3xl bg-gradient-to-br ${flow.accent}`} />
          <h1 className="mt-5 text-4xl font-black tracking-tight text-white">{flow.title}</h1>
          <p className="mt-3 text-slate-300">{flow.summary}</p>

          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/10 p-4">
            <p className="text-sm text-red-100">{flow.callType} number</p>
            <p className="mt-1 text-4xl font-black text-white">{flow.number}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={`tel:${flow.number}`} className="btn-danger inline-flex items-center gap-2"><Phone size={18} />Call Now</a>
              <button className="btn-soft inline-flex items-center gap-2" onClick={() => copy(flow.number)}><Copy size={18} />Copy</button>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-100">
            <b>Accuracy policy:</b> This demo uses structured emergency guidance. Real deployment must verify country, city, embassy and transport data regularly.
          </div>
        </div>

        <ProgressChecklist storageKey={`emergency-${id}-checklist`} steps={flow.checklist} />
      </section>

      <section className="mt-6 glass rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-white">Emergency phrases</h2>
            <p className="mt-1 text-sm text-slate-400">Copy short phrases. Better than translating the whole app poorly.</p>
          </div>
          <span className="badge">English · Hindi · Telugu · Tamil · Spanish · French · German</span>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-slate-400">
              <tr className="border-b border-slate-700">
                <th className="py-3 pr-4">English</th>
                <th className="py-3 pr-4">Hindi</th>
                <th className="py-3 pr-4">Telugu</th>
                <th className="py-3 pr-4">Tamil</th>
                <th className="py-3 pr-4">Spanish</th>
                <th className="py-3 pr-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {phraseTranslations.map((row) => (
                <tr key={row.key} className="border-b border-slate-800 text-slate-200">
                  <td className="py-3 pr-4">{row.en}</td>
                  <td className="py-3 pr-4">{row.hi}</td>
                  <td className="py-3 pr-4">{row.te}</td>
                  <td className="py-3 pr-4">{row.ta}</td>
                  <td className="py-3 pr-4">{row.es}</td>
                  <td className="py-3 pr-4"><button className="btn-soft px-3 py-2" onClick={() => copy(row.en)}>Copy</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
