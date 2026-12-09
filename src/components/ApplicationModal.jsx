import { useState } from 'react'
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
  const { setApplications } = useAppData()
  const [form, setForm] = useState(() => application ? { ...application } : createBlankApplication())
  const isEditing = Boolean(application)

  function saveApplication(event) {
    event.preventDefault()

    const savedApplication = {
      ...form,
      company: form.company.trim(),
      title: form.title.trim(),
      location: form.location.trim(),
      url: form.url.trim(),
    }

    if (!savedApplication.company || !savedApplication.title) return

    if (isEditing) {
      setApplications((items) => items.map((item) => (
        item.id === application.id ? { ...savedApplication, id: item.id } : item
      )))
    } else {
      setApplications((items) => [{ ...savedApplication, id: Date.now() }, ...items])
    }

    onClose()
  }

  return (
    <Modal title={isEditing ? 'Edit application' : 'Add application'} onClose={onClose}>
      <form onSubmit={saveApplication} className="space-y-4">
        {[
          ['Company', 'company'],
          ['Job title', 'title'],
          ['Location', 'location'],
          ['Job link', 'url'],
        ].map(([label, name]) => (
          <label key={name} className={labelClass}>
            {label}
            <input
              required={name === 'company' || name === 'title'}
              className={inputClass}
              value={form[name] ?? ''}
              onChange={(event) => setForm({ ...form, [name]: event.target.value })}
              placeholder={label}
            />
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

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryButton}>{isEditing ? 'Save application' : 'Add application'}</button>
        </div>
      </form>
    </Modal>
  )
}
