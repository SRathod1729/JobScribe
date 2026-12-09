import { NavLink } from 'react-router-dom'
import { Archive, Bell, BriefcaseBusiness, ChartNoAxesCombined, FileText, LayoutDashboard, Settings2, Sparkles } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'

const links = [
  { label: 'Overview', icon: LayoutDashboard, to: '/' },
  { label: 'Applications', icon: BriefcaseBusiness, to: '/applications' },
  { label: 'My resumes', icon: FileText, to: '/resumes' },
  { label: 'AI suggestions', icon: Sparkles, to: '/ai-suggestions' },
  { label: 'Documents', icon: Archive, to: '/documents' },
]

export default function Sidebar({ onNavigate }) {
  const { settings } = useAppData()
  const initials = settings.name.split(' ').filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col border-r border-line bg-sidebar px-4 py-5">
      <a href="/" className="mb-10 flex items-center gap-3 px-2">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-white shadow-lg shadow-accent/20"><BriefcaseBusiness size={20} /></span>
        <span><strong className="block text-[17px] tracking-tight">JobScribe</strong><small className="text-xs text-slate-500">Your search, in focus</small></span>
      </a>
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Workspace</p>
      <nav className="space-y-1">
        {links.map(({ label, icon: Icon, to }) => <NavLink key={label} to={to} end={to === '/'} onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? 'bg-accent/15 font-medium text-blue-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}><Icon size={18} strokeWidth={1.8} />{label}{label === 'AI suggestions' && <span className="ml-auto rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] text-violet-300">AI</span>}</NavLink>)}
      </nav>
      <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Insights</p>
      <NavLink onClick={onNavigate} to="/analytics" className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-accent/15 text-blue-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}><ChartNoAxesCombined size={18} />Analytics</NavLink>
      <NavLink onClick={onNavigate} to="/reminders" className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-accent/15 text-blue-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}><Bell size={18} />Reminders<span className="ml-auto h-2 w-2 rounded-full bg-blue-400" /></NavLink>
      <div className="mt-auto rounded-xl border border-line bg-panel p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium"><Sparkles size={16} className="text-accent" />Keep momentum</div>
        <p className="text-xs leading-5 text-slate-400">You’re building a great habit. Add one more opportunity this week.</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full w-3/4 rounded-full bg-accent" /></div>
        <p className="mt-2 text-[11px] text-slate-500">3 of 4 weekly goal</p>
      </div>
      <NavLink onClick={onNavigate} to="/settings" className={({ isActive }) => `mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-accent/15 text-blue-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}`}><Settings2 size={18} />Settings</NavLink>
      <div className="mt-2 flex items-center gap-3 border-t border-line px-2 pt-4"><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-400 to-violet-500 text-xs font-semibold text-white">{initials}</div><div className="min-w-0"><p className="truncate text-sm font-medium">{settings.name}</p><p className="truncate text-xs text-slate-500">{settings.role}</p></div><span className="ml-auto text-slate-500">···</span></div>
    </aside>
  )
}
