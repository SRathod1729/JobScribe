import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BriefcaseBusiness, LoaderCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import { inputClass, primaryButton, secondaryButton } from '../components/FormFields.jsx'
import ApplicationModal from '../components/ApplicationModal.jsx'

const statuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']
const badgeStyles = { Saved: 'bg-slate-400/10 text-slate-300', Applied: 'bg-blue-400/10 text-blue-300', Interview: 'bg-violet-400/10 text-violet-300', Offer: 'bg-emerald-400/10 text-emerald-300', Rejected: 'bg-rose-400/10 text-rose-300' }
function normalizeSearchText(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

function matchesSearch(application, normalizedQuery) {
  if (!normalizedQuery) return true

  // Support the field names used by the current mock model and common API models.
  const searchableFields = [
    application.company,
    application.companyName,
    application.title,
    application.jobTitle,
    application.role,
  ]

  return searchableFields.some((field) => normalizeSearchText(field).includes(normalizedQuery))
}

export default function ApplicationsPage() {
  const {
    applications,
    applicationsLoading,
    applicationsError,
    retryLoadApplications,
    deleteApplication,
  } = useAppData()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [sort, setSort] = useState('Newest first')
  const [editor, setEditor] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const deleteInProgress = useRef(false)
  const hasLoadedApplications = useRef(false)

  useEffect(() => {
    if (!applicationsLoading && !applicationsError) {
      hasLoadedApplications.current = true
    }
  }, [applicationsLoading, applicationsError])

  useEffect(() => {
    setQuery(searchParams.get('search') ?? '')
  }, [searchParams])
  const visible = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query)

    return applications
      .filter((item) => matchesSearch(item, normalizedQuery))
      .filter((item) => filter === 'All statuses' || item.status === filter)
      .sort((a, b) => sort === 'Newest first'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date))
  }, [applications, query, filter, sort])

  function openEditor(application) { setEditor(application?.id ?? 'new') }

  async function confirmDelete() {
    if (deleteId === null || deleteInProgress.current) return

    deleteInProgress.current = true
    setPendingDeleteId(deleteId)
    setDeleteError('')

    try {
      await deleteApplication(deleteId)
      setDeleteId(null)
    } catch (error) {
      setDeleteError(error.message || 'Could not delete the application. Please try again.')
    } finally {
      deleteInProgress.current = false
      setPendingDeleteId(null)
    }
  }

  function closeDeleteModal() {
    if (deleteInProgress.current) return
    setDeleteError('')
    setDeleteId(null)
  }

  const applicationToEdit = editor === 'new' ? null : applications.find((item) => item.id === editor)
  const isInitialLoading = applicationsLoading && !hasLoadedApplications.current
  const initialLoadError = applicationsError && !hasLoadedApplications.current
  const pageDescription = isInitialLoading
    ? 'Loading your applications...'
    : initialLoadError
      ? 'Your applications could not be loaded.'
      : `${applications.length} opportunities in your pipeline. Keep every next step in view.`

  return <div><PageHeader eyebrow="Your job search" title="Applications" description={pageDescription} action={<button className={primaryButton} onClick={() => openEditor()}><Plus size={17} />Add application</button>} />
    {isInitialLoading ? <div role="status" className="flex items-center justify-center gap-3 rounded-xl border border-line bg-panel p-8 text-sm text-slate-400"><LoaderCircle size={18} className="animate-spin text-blue-300" />Loading applications...</div>
      : initialLoadError ? <section role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-5"><p className="text-sm font-medium text-rose-300">Applications are unavailable.</p><p className="mt-1 text-sm text-slate-400">{applicationsError}</p><button type="button" onClick={retryLoadApplications} disabled={applicationsLoading} className="mt-4 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50">{applicationsLoading ? 'Retrying...' : 'Retry'}</button></section>
        : <>
    {applicationsLoading && <p role="status" className="mb-4 rounded-lg border border-line bg-panel px-4 py-2 text-xs text-slate-400">Refreshing applications...</p>}
    {applicationsError && <section role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-400/20 bg-rose-400/5 px-4 py-3"><p className="text-sm text-rose-300">Application data notice: {applicationsError}. Showing the loaded application list.</p><button type="button" onClick={retryLoadApplications} disabled={applicationsLoading} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50">Retry</button></section>}
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-line bg-panel p-4 md:flex-row"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input aria-label="Search applications" className={`${inputClass} mt-0 pl-9`} placeholder="Search company or job title..." value={query} onChange={(event) => setQuery(event.target.value)} /></div><select aria-label="Filter by status" className={`${inputClass} mt-0 md:w-48`} value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><select aria-label="Sort applications" className={`${inputClass} mt-0 md:w-44`} value={sort} onChange={(event) => setSort(event.target.value)}><option>Newest first</option><option>Oldest first</option></select></div>
    {!visible.length ? <EmptyState title={applications.length ? 'No applications found' : 'No applications yet'} description={applications.length ? 'Try another company or job title, or adjust the status filter.' : 'Add your first opportunity to start tracking your search.'} /> : <div className="overflow-x-auto rounded-xl border border-line bg-panel"><table className="w-full min-w-[760px] text-left"><thead className="border-b border-line text-[10px] uppercase tracking-wider text-slate-500"><tr>{['Company / role', 'Status', 'Applied', 'Location', 'Actions'].map((heading) => <th key={heading} className="px-5 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-line">{visible.map((item) => <tr key={item.id} className="hover:bg-white/[.02]"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-blue-300"><BriefcaseBusiness size={16} /></span><span><strong className="block text-sm font-medium text-slate-200">{item.company}</strong><small className="text-xs text-slate-500">{item.title}</small></span></div></td><td className="px-5 py-4"><span className={`rounded-md px-2 py-1 text-[11px] font-medium ${badgeStyles[item.status]}`}>{item.status}</span></td><td className="px-5 py-4 text-sm text-slate-400">{new Date(`${item.date}T12:00:00`).toLocaleDateString()}</td><td className="px-5 py-4 text-sm text-slate-400">{item.location || '—'}</td><td className="px-5 py-4"><div className="flex gap-1"><button aria-label={`Edit ${item.company}`} onClick={() => openEditor(item)} className="rounded-md p-2 text-slate-400 hover:bg-white/5 hover:text-slate-100"><Pencil size={15} /></button><button aria-label={`Delete ${item.company}`} onClick={() => { setDeleteError(''); setDeleteId(item.id) }} className="rounded-md p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>}
        </>}
    {editor !== null && (editor === 'new' || applicationToEdit) && <ApplicationModal application={applicationToEdit} onClose={() => setEditor(null)} />}
    {deleteId !== null && <Modal title="Delete application?" onClose={closeDeleteModal}><p className="text-sm text-slate-400">This application will be removed from your tracker.</p>{deleteError && <p role="alert" className="mt-3 rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">{deleteError}</p>}<div className="mt-5 flex justify-end gap-2"><button className={secondaryButton} onClick={closeDeleteModal} disabled={pendingDeleteId !== null}>Cancel</button><button className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" onClick={confirmDelete} disabled={pendingDeleteId !== null} aria-busy={pendingDeleteId !== null}>{pendingDeleteId !== null ? 'Deleting...' : 'Delete'}</button></div></Modal>}
  </div>
}
