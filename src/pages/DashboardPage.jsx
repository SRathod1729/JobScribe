import { ArrowRight, Plus, Sparkles } from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import ApplicationPipeline from '../components/ApplicationPipeline.jsx'
import FollowUpPanel from '../components/FollowUpPanel.jsx'
import RecentActivity from '../components/RecentActivity.jsx'
import { stats } from '../data/dashboardData.js'
import { useAppData } from '../context/AppDataContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function DashboardPage() {
  const { settings, setIsApplicationModalOpen } = useAppData()
  const navigate = useNavigate()
  const firstName = settings.name.trim().split(/\s+/)[0] || 'there'
  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className="mb-2 flex items-center gap-2 text-xs font-medium text-blue-300"><Sparkles size={14} />MONDAY, JUNE 10, 2024</div><h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-[28px]">Good morning, {firstName} <span aria-hidden="true">✦</span></h1><p className="mt-2 text-sm text-slate-400">You’re making steady progress. Here’s your job search at a glance.</p></div><button type="button" onClick={() => setIsApplicationModalOpen(true)} className="inline-flex w-fit items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/15 hover:bg-blue-500"><Plus size={17} />Add application</button></section>
      <section aria-label="Job search statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <StatCard key={stat.label} {...stat} />)}</section>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.9fr)]"><ApplicationPipeline /><FollowUpPanel /></div>
      <RecentActivity />
      <section className="flex flex-col gap-4 rounded-xl border border-accent/20 bg-gradient-to-r from-accent/10 via-violet-500/5 to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-blue-300"><Sparkles size={19} /></span><div><h2 className="text-sm font-semibold">Make your next application stand out</h2><p className="mt-1 max-w-xl text-xs leading-5 text-slate-400">Get tailored resume suggestions based on the role you’re applying for.</p></div></div><button type="button" onClick={() => navigate('/ai-suggestions')} className="flex w-fit items-center gap-2 rounded-lg border border-accent/30 px-3.5 py-2.5 text-xs font-semibold text-blue-200 hover:bg-accent/10">Explore AI tools <ArrowRight size={14} /></button></section>
    </div>
  )
}
