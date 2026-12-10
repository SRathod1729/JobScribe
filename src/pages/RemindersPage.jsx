import { useState } from 'react'
import { CalendarClock, Check, CheckCircle2, Circle, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../components/FormFields.jsx'

const blankReminder = { company: '', title: '', date: new Date().toISOString().slice(0, 10), note: '', completed: false }
export default function RemindersPage() {
  const { reminders, setReminders } = useAppData()
  const [editor, setEditor] = useState(null)
  const [form, setForm] = useState(blankReminder)
  const [errors, setErrors] = useState({})
  const [deleteId, setDeleteId] = useState(null)
  function openEditor(reminder) { setEditor(reminder?.id ?? 'new'); setForm(reminder ? { ...reminder } : { ...blankReminder }); setErrors({}) }
  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    if (name === 'company' || name === 'title') {
      setErrors((current) => ({
        ...current,
        [name]: value.trim() ? '' : `${name === 'company' ? 'Company' : 'Job title'} is required.`,
      }))
    }
  }
  function save(event) {
    event.preventDefault()
    const nextErrors = {
      company: form.company.trim() ? '' : 'Company is required.',
      title: form.title.trim() ? '' : 'Job title is required.',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    const savedReminder = {
      ...form,
      company: form.company.trim(),
      title: form.title.trim(),
      note: form.note.trim(),
    }
    if (editor === 'new') setReminders((items) => [...items, { ...savedReminder, id: Date.now() }])
    else setReminders((items) => items.map((item) => item.id === editor ? { ...savedReminder, id: item.id } : item))
    setEditor(null)
  }
  const sorted = [...reminders].sort((a, b) => a.date.localeCompare(b.date))
  return <div><PageHeader eyebrow="Stay in touch" title="Reminders" description="Plan a thoughtful follow-up and never lose track of a conversation." action={<button className={primaryButton} onClick={() => openEditor()}><Plus size={17} />Add reminder</button>} />
    <div className="mb-5 grid gap-3 sm:grid-cols-3"><Summary label="Upcoming" count={reminders.filter((item) => !item.completed).length} /><Summary label="Completed" count={reminders.filter((item) => item.completed).length} /><Summary label="Due today" count={reminders.filter((item) => !item.completed && item.date === new Date().toISOString().slice(0, 10)).length} /></div>
    {!sorted.length ? <EmptyState title="No reminders planned" description="Add a follow-up reminder to keep your job search moving." /> : <div className="space-y-3">{sorted.map((item) => <article key={item.id} className={`flex flex-col gap-3 rounded-xl border border-line bg-panel p-4 sm:flex-row sm:items-center sm:p-5 ${item.completed ? 'opacity-60' : ''}`}><button aria-label={item.completed ? 'Mark incomplete' : 'Mark completed'} onClick={() => setReminders((items) => items.map((reminder) => reminder.id === item.id ? { ...reminder, completed: !reminder.completed } : reminder))} className="hidden text-slate-500 hover:text-emerald-300 sm:block">{item.completed ? <CheckCircle2 size={19} className="text-emerald-400" /> : <Circle size={19} />}</button><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-amber-300"><CalendarClock size={18} /></span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className={`truncate text-sm font-medium text-slate-200 ${item.completed ? 'line-through' : ''}`}>{item.company} <span className="text-slate-500">· {item.title}</span></h2>{item.completed && <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">Done</span>}</div><p className="mt-1 text-xs text-slate-400">{item.note || 'Follow up about your application'}</p><p className="mt-1.5 text-[11px] text-slate-500">{new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p></div><div className="flex gap-1 self-end sm:self-center"><button aria-label="Mark completed" onClick={() => setReminders((items) => items.map((reminder) => reminder.id === item.id ? { ...reminder, completed: !reminder.completed } : reminder))} className="rounded-md p-2 text-slate-400 hover:bg-emerald-400/10 hover:text-emerald-300 sm:hidden"><Check size={15} /></button><button aria-label={`Edit reminder for ${item.company}`} onClick={() => openEditor(item)} className="rounded-md p-2 text-slate-400 hover:bg-white/5"><Pencil size={15} /></button><button aria-label={`Delete reminder for ${item.company}`} onClick={() => setDeleteId(item.id)} className="rounded-md p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15} /></button></div></article>)}</div>}
    {editor !== null && <Modal title={editor === 'new' ? 'Add follow-up reminder' : 'Edit reminder'} onClose={() => setEditor(null)}><form noValidate onSubmit={save} className="space-y-4"><label className={labelClass}>Company<input aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? 'reminder-company-error' : undefined} className={`${inputClass} ${errors.company ? 'border-rose-400 focus:border-rose-400' : ''}`} value={form.company} onChange={(event) => updateField('company', event.target.value)} placeholder="Company name" />{errors.company && <span id="reminder-company-error" role="alert" className="mt-1 block text-xs font-normal text-rose-300">{errors.company}</span>}</label><label className={labelClass}>Job title<input aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'reminder-title-error' : undefined} className={`${inputClass} ${errors.title ? 'border-rose-400 focus:border-rose-400' : ''}`} value={form.title} onChange={(event) => updateField('title', event.target.value)} placeholder="Role" />{errors.title && <span id="reminder-title-error" role="alert" className="mt-1 block text-xs font-normal text-rose-300">{errors.title}</span>}</label><label className={labelClass}>Follow-up date<input type="date" className={inputClass} value={form.date} onChange={(event) => updateField('date', event.target.value)} /></label><label className={labelClass}>Note<input className={inputClass} value={form.note} onChange={(event) => updateField('note', event.target.value)} placeholder="What should you follow up about?" /></label><div className="flex justify-end gap-2"><button type="button" className={secondaryButton} onClick={() => setEditor(null)}>Cancel</button><button className={primaryButton}>Save reminder</button></div></form></Modal>}
    {deleteId !== null && <Modal title="Delete reminder?" onClose={() => setDeleteId(null)}><p className="text-sm text-slate-400">This reminder will be removed.</p><div className="mt-5 flex justify-end gap-2"><button className={secondaryButton} onClick={() => setDeleteId(null)}>Cancel</button><button className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white" onClick={() => { setReminders((items) => items.filter((item) => item.id !== deleteId)); setDeleteId(null) }}>Delete</button></div></Modal>}
  </div>
}
function Summary({ label, count }) { return <div className="rounded-xl border border-line bg-panel p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-slate-100">{count}</p></div> }
