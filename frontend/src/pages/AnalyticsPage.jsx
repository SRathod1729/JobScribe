import { useMemo } from 'react'
import { Activity, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, Trophy } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

const colors = { Saved: '#94a3b8', Applied: '#6f8cff', Interview: '#a78bfa', Offer: '#34d399', Rejected: '#fb7185' }
export default function AnalyticsPage() {
  const { applications, settings } = useAppData()
  const chartLine = settings.theme === 'Light' ? '#e2e8f0' : '#272d3a'
  const chartPanel = settings.theme === 'Light' ? '#ffffff' : '#171b26'
  const chartText = settings.theme === 'Light' ? '#475569' : '#e7eaf2'
  const byStatus = useMemo(() => ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'].map((status) => ({ name: status, value: applications.filter((item) => item.status === status).length })), [applications])
  const weeklyData = useMemo(() => {
    const weeks = []
    for (let offset = 5; offset >= 0; offset -= 1) {
      const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - start.getDay() - offset * 7)
      const end = new Date(start); end.setDate(end.getDate() + 7)
      const count = applications.filter((item) => { const date = new Date(`${item.date}T12:00:00`); return date >= start && date < end }).length
      weeks.push({ week: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), applications: count })
    }
    return weeks
  }, [applications])
  const interviews = applications.filter((item) => item.status === 'Interview').length
  const offers = applications.filter((item) => item.status === 'Offer').length
  const responseRate = applications.length ? Math.round(((interviews + offers) / applications.length) * 100) : 0
  const stats = [
    { label: 'Total applications', value: applications.length, icon: BriefcaseBusiness, detail: 'Across all statuses' },
    { label: 'Interviews', value: interviews, icon: CalendarDays, detail: 'Active conversations' },
    { label: 'Offers', value: offers, icon: Trophy, detail: 'Opportunities received' },
    { label: 'Response rate', value: `${responseRate}%`, icon: Activity, detail: 'Interview or offer stage' },
  ]
  return <div><PageHeader eyebrow="Your progress" title="Analytics" description="Understand your momentum and see where your applications stand." />
    <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon, detail }) => <article key={label} className="rounded-xl border border-line bg-panel p-4"><div className="flex items-center justify-between text-sm text-slate-400"><span>{label}</span><Icon size={17} className="text-blue-300" /></div><p className="mt-4 text-3xl font-semibold text-slate-100">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></article>)}</div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.8fr)]"><section className="rounded-xl border border-line bg-panel p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Applications per week</h2><p className="mt-1 text-xs text-slate-500">Based on application dates</p></div><ChartNoAxesCombined size={18} className="text-blue-300" /></div><div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke={chartLine} strokeDasharray="3 3" vertical={false} /><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#7f899d', fontSize: 11 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#7f899d', fontSize: 11 }} /><Tooltip cursor={{ fill: settings.theme === 'Light' ? '#0f172a0a' : '#ffffff08' }} contentStyle={{ background: chartPanel, border: `1px solid ${chartLine}`, borderRadius: 10, color: chartText, fontSize: 12 }} /><Bar dataKey="applications" name="Applications" fill="#6f8cff" radius={[5, 5, 0, 0]} maxBarSize={42} /></BarChart></ResponsiveContainer></div></section>
      <section className="rounded-xl border border-line bg-panel p-5 sm:p-6"><h2 className="text-sm font-semibold">Applications by status</h2><p className="mt-1 text-xs text-slate-500">Your current pipeline mix</p>{applications.length ? <><div className="mt-2 h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={byStatus.filter((item) => item.value > 0)} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={4} stroke="none">{byStatus.filter((item) => item.value > 0).map((item) => <Cell key={item.name} fill={colors[item.name]} />)}</Pie><Tooltip contentStyle={{ background: chartPanel, border: `1px solid ${chartLine}`, borderRadius: 10, color: chartText, fontSize: 12 }} /></PieChart></ResponsiveContainer></div><div className="grid grid-cols-2 gap-3">{byStatus.map((item) => <div key={item.name} className="flex items-center gap-2 text-xs"><span className="h-2 w-2 rounded-full" style={{ background: colors[item.name] }} /><span className="text-slate-400">{item.name}</span><strong className="ml-auto text-slate-200">{item.value}</strong></div>)}</div></> : <div className="grid h-64 place-items-center text-center text-xs text-slate-500">Add applications to see your pipeline chart.</div>}</section></div>
    <p className="mt-4 text-[11px] text-slate-600">Weekly totals are calculated from the mock application dates currently in your tracker.</p>
  </div>
}
