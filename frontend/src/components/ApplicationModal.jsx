import { useRef, useState } from 'react'
import { useAppData } from '../context/AppDataContext.jsx'
import Modal from './Modal.jsx'
import { inputClass, labelClass, primaryButton, secondaryButton } from './FormFields.jsx'

const statuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']

function createBlankApplication() {
  return {
    company: '',
    title: '',
    status: 'Applied',
    date: new Date().toISOString().slice(0, 10),
    location: '',
    url: '',
  }
}

export default function ApplicationModal({ application = null, onClose }) {
  const { createApplication, updateApplication } = useAppData()
  const [form, setForm] = useState(() => application ? { ...application } : createBlankApplication())
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const saveInProgress = useRef(false)
  const isEditing = Boolean(application)

  function closeModal() {
    if (saveInProgress.current) return
    setApiError('')
    setIsSaving(false)
    onClose()
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    if (name === 'company' || name === 'title') {
      setErrors((current) => ({
        ...current,
        [name]: value.trim() ? '' : `${name === 'company' ? 'Company' : 'Job title'} is required.`,
      }))
    }
  }

  async function saveApplication(event) {
    event.preventDefault()
    if (saveInProgress.current) return

    const nextErrors = {
      company: form.company.trim() ? '' : 'Company is required.',
      title: form.title.trim() ? '' : 'Job title is required.',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    const savedApplication = {
      ...form,
      company: form.company.trim(),
      title: form.title.trim(),
      location: form.location.trim(),
      url: form.url.trim(),
    }

    saveInProgress.current = true
    setIsSaving(true)
    setApiError('')

    try {
      if (isEditing) {
        await updateApplication(application.id, savedApplication)
      } else {
        await createApplication(savedApplication)
      }
      onClose()
    } catch (error) {
      setApiError(error.message || 'Could not save the application. Please try again.')
    } finally {
      saveInProgress.current = false
      setIsSaving(false)
    }
  }

  return (
    <Modal title={isEditing ? 'Edit application' : 'Add application'} onClose={closeModal}>
      <form noValidate onSubmit={saveApplication} className="space-y-4">
        {[
          ['Company', 'company'],
          ['Job title', 'title'],
          ['Location', 'location'],
          ['Job link', 'url'],
        ].map(([label, name]) => (
          <label key={name} className={labelClass}>
            {label}
            <input
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
              className={`${inputClass} ${errors[name] ? 'border-rose-400 focus:border-rose-400' : ''}`}
              value={form[name] ?? ''}
              onChange={(event) => updateField(name, event.target.value)}
              placeholder={label}
            />
            {errors[name] && <span id={`${name}-error`} role="alert" className="mt-1 block text-xs font-normal text-rose-300">{errors[name]}</span>}
          </label>
        ))}

        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>
            Status
            <select className={inputClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label className={labelClass}>
            Application date
            <input type="date" className={inputClass} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
          </label>
        </div>

        {apiError && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">{apiError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={secondaryButton} onClick={closeModal} disabled={isSaving}>Cancel</button>
          <button type="submit" className={primaryButton} disabled={isSaving} aria-busy={isSaving}>
            {isSaving ? 'Saving...' : isEditing ? 'Save application' : 'Add application'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
