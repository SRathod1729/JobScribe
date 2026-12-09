import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Menu, Plus, Search, Sparkles } from 'lucide-react'
import { recentActivity } from '../data/dashboardData.js'
import { useAppData } from '../context/AppDataContext.jsx'

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { setIsApplicationModalOpen } = useAppData()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notificationAreaRef = useRef(null)

  useEffect(() => {
    if (!notificationsOpen) return undefined

    function closeOnOutsideClick(event) {
      if (!notificationAreaRef.current?.contains(event.target)) {
        setNotificationsOpen(false)
      }
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') setNotificationsOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [notificationsOpen])

  useEffect(() => {
    setNotificationsOpen(false)
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-4 border-b border-line bg-ink/90 px-4 backdrop-blur md:px-8">
      <button onClick={onMenuClick} aria-label="Open navigation" className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/5 lg:hidden"><Menu size={20} /></button>
      <div className="relative max-w-xl flex-1">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input aria-label="Search" placeholder="Search jobs, companies, resumes..." className="h-10 w-full rounded-lg border border-line bg-panel pl-10 pr-4 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-accent/70" />
        <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 py-0.5 text-[10px] text-slate-500 sm:block">⌘ K</kbd>
      </div>
      <button type="button" onClick={() => navigate('/ai-suggestions')} className="hidden items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-slate-300 hover:bg-white/5 sm:flex"><Sparkles size={15} className="text-violet-300" />AI assistant</button>
      <div ref={notificationAreaRef} className="relative">
        <button type="button" aria-label="Notifications" aria-expanded={notificationsOpen} aria-controls="topbar-notifications" onClick={() => setNotificationsOpen((open) => !open)} className="relative grid h-10 w-10 place-items-center rounded-lg text-slate-400 hover:bg-white/5"><Bell size={18} /><i className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-blue-400" /></button>
        {notificationsOpen && <section id="topbar-notifications" aria-label="Notifications" className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-panel shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3"><div><h2 className="text-sm font-semibold text-slate-100">Notifications</h2><p className="mt-0.5 text-[11px] text-slate-500">Recent application activity</p></div><span className="rounded-full bg-accent/10 px-2 py-1 text-[10px] font-medium text-blue-300">{recentActivity.length} new</span></div>
          {recentActivity.length ? <ul className="max-h-80 divide-y divide-line overflow-y-auto">{recentActivity.map((item) => <li key={`${item.company}-${item.date}`}><button type="button" onClick={() => { setNotificationsOpen(false); navigate('/applications') }} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/5"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xs font-semibold ${item.color}`}>{item.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-slate-200">{item.company} · {item.role}</span><span className="mt-1 block text-[11px] text-slate-500">Status: {item.status}</span></span><time className="shrink-0 text-[10px] text-slate-500">{item.date}</time></button></li>)}</ul> : <div className="px-4 py-8 text-center"><Bell size={20} className="mx-auto text-slate-500" /><p className="mt-2 text-sm font-medium text-slate-300">You’re all caught up</p><p className="mt-1 text-xs text-slate-500">New application updates will appear here.</p></div>}
        </section>}
      </div>
      <button type="button" onClick={() => setIsApplicationModalOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-accent px-3.5 text-sm font-semibold text-white shadow-md shadow-accent/15 hover:bg-blue-500"><Plus size={17} /><span className="hidden sm:inline">Add application</span></button>
    </header>
  )
}
