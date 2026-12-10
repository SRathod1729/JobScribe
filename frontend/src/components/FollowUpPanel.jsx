import { ArrowRight, CalendarClock, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { followUps } from '../data/dashboardData.js'

export default function FollowUpPanel() {
  const navigate = useNavigate()
  return (
    <section id="follow-ups" className="rounded-xl border border-line bg-panel p-5 sm:p-6">
      <div className="flex items-start justify-between"><div><h2 className="font-semibold">Follow-up reminders</h2><p className="mt-1 text-sm text-slate-500">Stay on top of the conversation</p></div><span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-300">3 due</span></div>
      <div className="mt-4 divide-y divide-line">{followUps.map((item) => <div key={item.company} className="flex items-center gap-3 py-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xs font-semibold ${item.color}`}>{item.initials}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.company}<span className="font-normal text-slate-500"> · {item.role}</span></p><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><CalendarClock size={12} />{item.when}</p></div><button type="button" aria-label={`View ${item.company} reminder`} onClick={() => navigate('/reminders')} className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-white/5 hover:text-slate-200"><ChevronRight size={17} /></button></div>)}</div>
      <button type="button" onClick={() => navigate('/reminders')} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-line py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5">View all reminders <ArrowRight size={14} /></button>
    </section>
  )
}
