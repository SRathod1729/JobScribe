import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { recentActivity } from '../data/dashboardData.js'

const statusColors = { Interview: 'bg-violet-400/10 text-violet-300', Applied: 'bg-blue-400/10 text-blue-300', 'Follow-up due': 'bg-amber-400/10 text-amber-300', Saved: 'bg-slate-400/10 text-slate-300' }

export default function RecentActivity() {
  const navigate = useNavigate()
  return (
    <section className="rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6"><div><h2 className="font-semibold">Recent activity</h2><p className="mt-1 text-sm text-slate-500">Your latest application updates</p></div><button type="button" onClick={() => navigate('/applications')} className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200">See all <ArrowUpRight size={14} /></button></div>
      <div className="divide-y divide-line">{recentActivity.map((item) => <div key={item.company} className="flex items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-xs font-semibold ${item.color}`}>{item.initials}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-200">{item.company}</p><p className="truncate text-xs text-slate-500">{item.role}</p></div><span className={`hidden rounded-md px-2 py-1 text-[11px] font-medium sm:inline-flex ${statusColors[item.status]}`}>{item.status}</span><span className="whitespace-nowrap text-xs text-slate-500">{item.date}</span></div>)}</div>
      <div className="flex w-full items-center justify-center gap-2 border-t border-line py-3 text-xs font-medium text-slate-400">View activity history <ArrowRight size={14} /></div>
    </section>
  )
}
