import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BriefcaseBusiness, Pencil, Plus, Search, Trash2 } from 'lucide-react'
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
    deleteApplication,
  } = useAppData()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [sort, setSort] = useState('Newest first')
  const [editor, setEditor] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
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

  function confirmDelete() {
    deleteApplication(deleteId)
    setDeleteId(null)
  }

  const applicationToEdit = editor === 'new' ? null : applications.find((item) => item.id === editor)

  return <div><PageHeader eyebrow="Your job search" title="Applications" description={`${applications.length} opportunities in your pipeline. Keep every next step in view.`} action={<button className={primaryButton} onClick={() => openEditor()}><Plus size={17} />Add application</button>} />
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-line bg-panel p-4 md:flex-row"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input aria-label="Search applications" className={`${inputClass} mt-0 pl-9`} placeholder="Search company or job title..." value={query} onChange={(event) => setQuery(event.target.value)} /></div><select aria-label="Filter by status" className={`${inputClass} mt-0 md:w-48`} value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><select aria-label="Sort applications" className={`${inputClass} mt-0 md:w-44`} value={sort} onChange={(event) => setSort(event.target.value)}><option>Newest first</option><option>Oldest first</option></select></div>
    {!visible.length ? <EmptyState title={applications.length ? 'No applications found' : 'No applications yet'} description={applications.length ? 'Try another company or job title, or adjust the status filter.' : 'Add your first opportunity to start tracking your search.'} /> : <div className="overflow-x-auto rounded-xl border border-line bg-panel"><table className="w-full min-w-[760px] text-left"><thead className="border-b border-line text-[10px] uppercase tracking-wider text-slate-500"><tr>{['Company / role', 'Status', 'Applied', 'Location', 'Actions'].map((heading) => <th key={heading} className="px-5 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-line">{visible.map((item) => <tr key={item.id} className="hover:bg-white/[.02]"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-blue-300"><BriefcaseBusiness size={16} /></span><span><strong className="block text-sm font-medium text-slate-200">{item.company}</strong><small className="text-xs text-slate-500">{item.title}</small></span></div></td><td className="px-5 py-4"><span className={`rounded-md px-2 py-1 text-[11px] font-medium ${badgeStyles[item.status]}`}>{item.status}</span></td><td className="px-5 py-4 text-sm text-slate-400">{new Date(`${item.date}T12:00:00`).toLocaleDateString()}</td><td className="px-5 py-4 text-sm text-slate-400">{item.location || '—'}</td><td className="px-5 py-4"><div className="flex gap-1"><button aria-label={`Edit ${item.company}`} onClick={() => openEditor(item)} className="rounded-md p-2 text-slate-400 hover:bg-white/5 hover:text-slate-100"><Pencil size={15} /></button><button aria-label={`Delete ${item.company}`} onClick={() => setDeleteId(item.id)} className="rounded-md p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>}
    {editor !== null && (editor === 'new' || applicationToEdit) && <ApplicationModal application={applicationToEdit} onClose={() => setEditor(null)} />}
    {deleteId !== null && <Modal title="Delete application?" onClose={() => setDeleteId(null)}><p className="text-sm text-slate-400">This application will be removed from your mock tracker.</p><div className="mt-5 flex justify-end gap-2"><button className={secondaryButton} onClick={() => setDeleteId(null)}>Cancel</button><button className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white" onClick={confirmDelete}>Delete</button></div></Modal>}
  </div>
}
