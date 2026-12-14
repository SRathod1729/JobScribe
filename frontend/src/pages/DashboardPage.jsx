import { useEffect, useRef } from 'react'
import { ArrowRight, Plus, Sparkles } from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import ApplicationPipeline from '../components/ApplicationPipeline.jsx'
import FollowUpPanel from '../components/FollowUpPanel.jsx'
import RecentActivity from '../components/RecentActivity.jsx'
import { useAppData } from '../context/AppDataContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function DashboardPage() {
  const {
    applications,
    applicationsLoading,
    applicationsError,
    retryLoadApplications,
    settings,
    setIsApplicationModalOpen,
  } = useAppData()
  const hasLoadedApplications = useRef(false)
  const navigate = useNavigate()
  const firstName = settings.name.trim().split(/\s+/)[0] || 'there'
  const isInitialLoading = applicationsLoading && !hasLoadedApplications.current
  const initialLoadError = applicationsError && !hasLoadedApplications.current

  useEffect(() => {
    if (!applicationsLoading && !applicationsError) {
      hasLoadedApplications.current = true
    }
  }, [applicationsLoading, applicationsError])

  const applicationsSent = applications.filter((application) => application.status !== 'Saved').length
  const interviews = applications.filter((application) => application.status === 'Interview').length
  const offers = applications.filter((application) => application.status === 'Offer').length
  const responseRate = applications.length
    ? Math.round(((interviews + offers) / applications.length) * 100)
    : 0

  const stats = [
    { label: 'Applications sent', value: applicationsSent, detail: 'Excludes saved applications', icon: 'send' },
    { label: 'In interview', value: interviews, detail: 'Current applications in interview', icon: 'users' },
    { label: 'Offers received', value: offers, detail: 'Current applications with offers', icon: 'award' },
    { label: 'Response rate', value: `${responseRate}%`, detail: 'Interview + offers / total applications', icon: 'chart' },
  ]

  const currentDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase()
  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className="mb-2 flex items-center gap-2 text-xs font-medium text-blue-300"><Sparkles size={14} />{currentDate}</div><h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-[28px]">Good morning, {firstName} <span aria-hidden="true">✦</span></h1><p className="mt-2 text-sm text-slate-400">You’re making steady progress. Here’s your job search at a glance.</p></div><button type="button" onClick={() => setIsApplicationModalOpen(true)} className="inline-flex w-fit items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/15 hover:bg-blue-500"><Plus size={17} />Add application</button></section>
      {initialLoadError ? (
        <section role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-5">
          <p className="text-sm font-medium text-rose-300">Dashboard statistics could not load.</p>
          <p className="mt-1 text-sm text-slate-400">{applicationsError}</p>
          <button
            type="button"
            onClick={retryLoadApplications}
            disabled={applicationsLoading}
            className="mt-4 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {applicationsLoading ? 'Retrying...' : 'Retry'}
          </button>
        </section>
      ) : (
        <>
          {isInitialLoading && <p role="status" className="text-xs text-slate-400">Loading application statistics...</p>}
          {applicationsLoading && hasLoadedApplications.current && (
            <p role="status" className="rounded-lg border border-line bg-panel px-4 py-2 text-xs text-slate-400">
              Refreshing dashboard statistics...
            </p>
          )}
          {applicationsError && hasLoadedApplications.current && (
            <section role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-400/20 bg-rose-400/5 px-4 py-3">
              <p className="text-sm text-rose-300">Application data notice: {applicationsError}. Showing the last loaded statistics.</p>
              <button
                type="button"
                onClick={retryLoadApplications}
                disabled={applicationsLoading}
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Retry
              </button>
            </section>
          )}
          <section aria-label="Job search statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.label}
                {...stat}
                trend="N/A"
                value={isInitialLoading ? '...' : stat.value}
                detail={isInitialLoading ? 'Loading applications...' : stat.detail}
              />
            ))}
          </section>
        </>
      )}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.9fr)]"><ApplicationPipeline /><FollowUpPanel /></div>
      <RecentActivity />
      <section className="flex flex-col gap-4 rounded-xl border border-accent/20 bg-gradient-to-r from-accent/10 via-violet-500/5 to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-blue-300"><Sparkles size={19} /></span><div><h2 className="text-sm font-semibold">Make your next application stand out</h2><p className="mt-1 max-w-xl text-xs leading-5 text-slate-400">Get tailored resume suggestions based on the role you’re applying for.</p></div></div><button type="button" onClick={() => navigate('/ai-suggestions')} className="flex w-fit items-center gap-2 rounded-lg border border-accent/30 px-3.5 py-2.5 text-xs font-semibold text-blue-200 hover:bg-accent/10">Explore AI tools <ArrowRight size={14} /></button></section>
    </div>
  )
}
