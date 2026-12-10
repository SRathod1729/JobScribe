import { ArrowUpRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { pipeline } from '../data/dashboardData.js'

export default function ApplicationPipeline() {
  const navigate = useNavigate()
  const total = pipeline.reduce((sum, item) => sum + item.count, 0)
  return (
    <section id="pipeline" className="rounded-xl border border-line bg-panel p-5 sm:p-6">
      <div className="flex items-start justify-between"><div><h2 className="font-semibold">Application pipeline</h2><p className="mt-1 text-sm text-slate-500">A snapshot of your job search</p></div><button type="button" onClick={() => navigate('/applications')} className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200">View board <ArrowUpRight size={14} /></button></div>
      <div className="mt-7 flex h-3 overflow-hidden rounded-full bg-slate-800">{pipeline.map((item) => <div key={item.name} title={`${item.name}: ${item.count}`} className={`${item.color} transition-all`} style={{ width: `${(item.count / total) * 100}%` }} />)}</div>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 xl:grid-cols-5">{pipeline.map((item) => <div key={item.name} className="flex items-center gap-2"><span className={`h-2 w-2 shrink-0 rounded-full ${item.color}`} /><span className="text-xs text-slate-400">{item.name}</span><span className="ml-auto text-sm font-medium text-slate-200">{item.count}</span></div>)}</div>
    </section>
  )
}
