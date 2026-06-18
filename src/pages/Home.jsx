import { Link } from 'react-router-dom'
import { AlertTriangle, BookmarkCheck, Globe2, ShieldCheck, WifiOff } from 'lucide-react'
import EmergencyToolkit from '../components/EmergencyToolkit'

export default function Home({ labels, toast }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="badge border-red-400/30 bg-red-400/10 text-red-100"><AlertTriangle size={14} /> Offline-first emergency copilot for international travelers</span>
          <h1 className="section-title mt-6 text-white">
            Get Help When <span className="bg-gradient-to-r from-red-400 to-orange-300 bg-clip-text text-transparent">It Matters</span><br />Most.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Lost passport. Medical emergency. Theft. Weak network. Low battery. TravelMate AI provides SOS alerts, verified emergency contacts, local document vault, offline emergency packs, train/flight/bus journey preparation and step-by-step crisis guidance.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/safety" className="btn-danger inline-flex items-center gap-2"><ShieldCheck size={18} />{labels.enterSafety}</Link>
            <Link to="/planner" className="btn-primary">Open Journey Planner</Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-400">
            <span className="badge"><ShieldCheck size={14} /> Verified-data structure</span>
            <span className="badge"><WifiOff size={14} /> Works offline pack</span>
            <span className="badge"><Globe2 size={14} /> 13 languages + emergency phrases</span>
          </div>
        </div>

        <div className="glass rounded-[2rem] p-5 shadow-glow">
          <div className="rounded-[1.5rem] border border-slate-700/70 bg-slate-950/80 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-cyan-200">Live project focus</p>
                <h2 className="text-2xl font-black text-white">Safety before booking</h2>
              </div>
              <span className="rounded-full bg-red-500/20 px-3 py-1 text-sm font-bold text-red-100">SOS Ready</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ['Lost Passport', 'Police report + embassy flow'],
                ['Medical Emergency', 'Ambulance + hospital checklist'],
                ['Robbery / Theft', 'Police + bank blocking'],
                ['Low Network', 'Offline saved routes']
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4">
                  <h3 className="font-black text-white">{title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-sm text-yellow-100">
              <b>Booking position:</b> showcase mode only. The app prepares route details and opens the official portal. No fake PNRs, no fake payments, no fake confirmed tickets.
            </div>
          </div>
        </div>
      </section>

      <EmergencyToolkit toast={toast} />

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          ['Safety Mode', 'Crisis-specific flows with call, copy, share location and progress checklist.'],
          ['Planner Modes', 'Normal, Emergency/Tatkal and Low Network modes support train, flight and bus with clear mode differences.'],
          ['Offline Pack', 'Emergency numbers, saved plans, document metadata, checklists and phrases stay available through localStorage.']
        ].map(([title, text]) => (
          <div key={title} className="glass rounded-3xl p-5">
            <BookmarkCheck className="text-cyan-300" />
            <h3 className="mt-4 text-xl font-black text-white">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
