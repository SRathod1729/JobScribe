import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext.jsx'

const statusColors = {
  Saved: 'bg-slate-400/10 text-slate-300',
  Applied: 'bg-blue-400/10 text-blue-300',
  Interview: 'bg-violet-400/10 text-violet-300',
  Offer: 'bg-emerald-400/10 text-emerald-300',
  Rejected: 'bg-rose-400/10 text-rose-300',
}
const fallbackStatusColor = 'bg-slate-400/10 text-slate-300'
const companyColors = [
  'bg-pink-500/15 text-pink-300',
  'bg-indigo-500/15 text-indigo-300',
  'bg-violet-500/15 text-violet-300',
  'bg-blue-500/15 text-blue-300',
]

function getCompanyInitials(company) {
  const words = typeof company === 'string' ? company.trim().split(/\s+/).filter(Boolean) : []
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('') || '?'
}

function getCompanyColor(company) {
  const name = typeof company === 'string' ? company : ''
  const colorIndex = [...name].reduce((total, character) => total + character.charCodeAt(0), 0) % companyColors.length
  return companyColors[colorIndex]
}

function formatApplicationDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable'

  return parsedDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function RecentActivity() {
  const navigate = useNavigate()
  const { applications, applicationsLoading, applicationsError, retryLoadApplications } = useAppData()
  const latestApplications = [...applications]
    .sort((first, second) => {
      const firstDate = Date.parse(first.date)
      const secondDate = Date.parse(second.date)
      const firstIsValid = !Number.isNaN(firstDate)
      const secondIsValid = !Number.isNaN(secondDate)

      if (!firstIsValid && !secondIsValid) return 0
      if (!firstIsValid) return 1
      if (!secondIsValid) return -1
      return secondDate - firstDate
    })
    .slice(0, 5)

  const hasApplications = applications.length > 0
  const showInitialError = Boolean(applicationsError) && !hasApplications

  return (
    <section className="rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6"><div><h2 className="font-semibold">Recent applications</h2><p className="mt-1 text-sm text-slate-500">Your latest job applications</p></div><button type="button" onClick={() => navigate('/applications')} className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200">See all <ArrowUpRight size={14} /></button></div>
      {applicationsError && hasApplications && <div role="status" className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 text-xs text-amber-300 sm:px-6"><span>Could not refresh applications. Showing the latest loaded data.</span><button type="button" onClick={retryLoadApplications} className="font-medium text-blue-300 hover:text-blue-200">Retry</button></div>}
      {applicationsLoading && !hasApplications ? (
        <p role="status" className="px-5 py-10 text-center text-sm text-slate-400 sm:px-6">Loading applications...</p>
      ) : showInitialError ? (
        <div role="alert" className="flex flex-col items-center gap-3 px-5 py-8 text-center sm:px-6"><p className="text-sm text-rose-300">{applicationsError}</p><button type="button" onClick={retryLoadApplications} className="rounded-md border border-line px-3 py-2 text-xs font-medium text-blue-300 hover:bg-panel-muted">Retry</button></div>
      ) : !applicationsLoading && !applicationsError && !hasApplications ? (
        <p className="px-5 py-10 text-center text-sm text-slate-400 sm:px-6">No applications yet. Add an application to see it here.</p>
      ) : (
        <div className="divide-y divide-line">{latestApplications.map((application) => {
          const status = typeof application.status === 'string' && application.status.trim()
            ? application.status
            : 'Unknown status'

          return <div key={String(application.id)} className="flex items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-xs font-semibold ${getCompanyColor(application.company)}`}>{getCompanyInitials(application.company)}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-200">{application.company || 'Company unavailable'}</p><p className="truncate text-xs text-slate-500">{application.title || 'Job title unavailable'}</p></div><span className={`hidden rounded-md px-2 py-1 text-[11px] font-medium sm:inline-flex ${statusColors[status] ?? fallbackStatusColor}`}>{status}</span><span className="whitespace-nowrap text-xs text-slate-500">{formatApplicationDate(application.date)}</span></div>
        })}</div>
      )}
      <div className="flex w-full items-center justify-center gap-2 border-t border-line py-3 text-xs font-medium text-slate-400">Sorted by application date <ArrowRight size={14} /></div>
    </section>
  )
}
