import { NavLink } from 'react-router-dom'
import { Activity, BarChart3, Bookmark, LayoutDashboard, ShieldAlert, TrainFront } from 'lucide-react'
import LanguageSelector from './LanguageSelector'

const linkBase = 'flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition border'
const inactive = 'border-transparent text-slate-300 hover:border-cyan-400/20 hover:bg-slate-900'
const active = 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200'

function LinkItem({ to, children }) {
  return (
    <NavLink to={to} className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}>
      {children}
    </NavLink>
  )
}

export default function Navbar({ language, onLanguageChange, labels }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 font-black tracking-tight text-slate-50">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/30">
            <TrainFront size={20} />
          </span>
          <span>TravelMate AI</span>
          <span className="hidden rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2 py-1 text-xs text-yellow-200 sm:inline">
            Emergency Travel Copilot
          </span>
        </NavLink>

        <nav className="flex max-w-full items-center gap-2 overflow-x-auto no-scrollbar">
          <LanguageSelector language={language} onChange={onLanguageChange} />
          <LinkItem to="/safety"><ShieldAlert size={16} />{labels.safety}</LinkItem>
          <LinkItem to="/planner"><TrainFront size={16} />{labels.planner}</LinkItem>
          <LinkItem to="/saved"><Bookmark size={16} />{labels.saved}</LinkItem>
          <LinkItem to="/admin"><LayoutDashboard size={16} />{labels.admin}</LinkItem>
          <LinkItem to="/analyze"><BarChart3 size={16} />{labels.analyze}</LinkItem>
          <span className="badge hidden lg:inline-flex"><Activity size={14} /> Offline Catalogue Active</span>
        </nav>
      </div>
    </header>
  )
}
