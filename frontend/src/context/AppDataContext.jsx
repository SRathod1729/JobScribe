import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { getDefaultResumeId, getStoredMetadataDocuments, getStoredResumes } from '../services/documentStorage.js'

const AppDataContext = createContext(null)
const SETTINGS_STORAGE_KEY = 'jobscribe-settings'
const APPLICATIONS_STORAGE_KEY = 'jobScribeApplications'
const REMINDERS_STORAGE_KEY = 'jobScribeReminders'
const applicationStatuses = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']

const defaultSettings = {
  name: 'Sakshi Rathod',
  email: 'sakshirathod7169@gmail.com',
  role: 'Fresher – IT / MERN Stack Developer',
  theme: 'Dark',
  emailUpdates: true,
  reminderNotifications: true,
  weeklySummary: false,
}

function loadSettings() {
  try {
    const storedSettings = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY))
    return storedSettings ? { ...defaultSettings, ...storedSettings } : defaultSettings
  } catch {
    return defaultSettings
  }
}

function daysAgo(days) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().slice(0, 10)
}

function daysAhead(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const startingApplications = [
  { id: 1, company: 'Figma', title: 'Product Designer', status: 'Interview', date: daysAgo(2), location: 'Remote', url: 'figma.com/careers' },
  { id: 2, company: 'Stripe', title: 'Frontend Engineer', status: 'Applied', date: daysAgo(5), location: 'San Francisco, CA', url: '' },
  { id: 3, company: 'Linear', title: 'Product Designer', status: 'Applied', date: daysAgo(10), location: 'Remote', url: '' },
  { id: 4, company: 'Webflow', title: 'UI Engineer', status: 'Saved', date: daysAgo(16), location: 'New York, NY', url: '' },
  { id: 5, company: 'Notion', title: 'UX Engineer', status: 'Offer', date: daysAgo(23), location: 'Remote', url: '' },
]

function loadApplications() {
  try {
    const savedApplications = localStorage.getItem(APPLICATIONS_STORAGE_KEY)

    // Keep the demo records on a first visit, but respect even an intentionally empty saved list.
    if (savedApplications === null) return startingApplications

    const parsedApplications = JSON.parse(savedApplications)
    if (!Array.isArray(parsedApplications)) return startingApplications

    const usedIds = new Set()
    return parsedApplications.reduce((applications, item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return applications

      const id = item.id ?? `saved-${Date.now()}-${index}`
      const idKey = String(id)
      if (usedIds.has(idKey)) return applications
      usedIds.add(idKey)

      const company = item.company ?? item.companyName
      const title = item.title ?? item.jobTitle ?? item.role
      if (typeof company !== 'string' || !company.trim() || typeof title !== 'string' || !title.trim()) {
        return applications
      }

      const date = typeof item.date === 'string' && !Number.isNaN(Date.parse(item.date))
        ? item.date
        : new Date().toISOString().slice(0, 10)

      applications.push({
        ...item,
        id,
        company: company.trim(),
        title: title.trim(),
        status: applicationStatuses.includes(item.status) ? item.status : 'Saved',
        date,
        location: typeof item.location === 'string' ? item.location : '',
        url: typeof item.url === 'string' ? item.url : '',
      })

      return applications
    }, [])
  } catch {
    // Fall back to the demo list if storage is unavailable or contains invalid JSON.
    return startingApplications
  }
}

const startingReminders = [
  { id: 1, company: 'Linear', title: 'Product Designer', date: daysAhead(1), note: 'Check in with the hiring manager', completed: false },
  { id: 2, company: 'Vercel', title: 'Frontend Engineer', date: daysAhead(2), note: 'Send a thank-you after the interview', completed: false },
  { id: 3, company: 'Notion', title: 'UX Engineer', date: daysAhead(4), note: 'Ask about the next steps', completed: true },
]

function loadReminders() {
  try {
    const savedReminders = localStorage.getItem(REMINDERS_STORAGE_KEY)
    if (savedReminders === null) return startingReminders

    const parsedReminders = JSON.parse(savedReminders)
    if (!Array.isArray(parsedReminders)) return startingReminders
    if (parsedReminders.length === 0) return []

    const usedIds = new Set()
    const validReminders = parsedReminders.reduce((items, reminder, index) => {
      if (!reminder || typeof reminder !== 'object' || Array.isArray(reminder)) return items

      const company = typeof reminder.company === 'string' ? reminder.company.trim() : ''
      const title = typeof reminder.title === 'string' ? reminder.title.trim() : ''
      if (!company || !title) return items

      const id = reminder.id ?? `saved-${Date.now()}-${index}`
      const idKey = String(id)
      if (usedIds.has(idKey)) return items
      usedIds.add(idKey)

      const date = typeof reminder.date === 'string' && !Number.isNaN(Date.parse(reminder.date))
        ? reminder.date
        : new Date().toISOString().slice(0, 10)

      items.push({
        ...reminder,
        id,
        company,
        title,
        date,
        note: typeof reminder.note === 'string' ? reminder.note : '',
        completed: reminder.completed === true,
      })
      return items
    }, [])

    return validReminders.length ? validReminders : startingReminders
  } catch {
    // Keep the sample reminders available if storage contains invalid JSON or is unavailable.
    return startingReminders
  }
}

export function AppDataProvider({ children }) {
  const [applications, setApplications] = useState(loadApplications)
  const [resumes, setResumes] = useState([
    { id: 1, name: 'Jordan_Davis_Product_Resume.pdf', size: '248 KB', updated: 'Jun 8, 2024', isDefault: true },
    { id: 2, name: 'Jordan_Davis_Engineering_Resume.pdf', size: '312 KB', updated: 'Jun 2, 2024', isDefault: false },
  ])
  const [resumesLoading, setResumesLoading] = useState(true)
  const [resumesError, setResumesError] = useState('')
  const [documents, setDocuments] = useState([
    { id: 1, name: 'Product Designer Cover Letter.pdf', type: 'Cover letter', size: '84 KB', updated: 'Jun 8, 2024' },
    { id: 2, name: 'Figma Interview Notes.docx', type: 'Interview notes', size: '22 KB', updated: 'Jun 10, 2024' },
    { id: 3, name: 'Portfolio Links.pdf', type: 'Portfolio', size: '126 KB', updated: 'Jun 5, 2024' },
  ])
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [documentsError, setDocumentsError] = useState('')
  const [reminders, setReminders] = useState(loadReminders)
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)

  function createApplication(application) {
    const createdApplication = { ...application, id: Date.now() }
    setApplications((currentApplications) => [createdApplication, ...currentApplications])
    return createdApplication
  }

  function updateApplication(id, application) {
    const updatedApplication = { ...application, id }
    setApplications((currentApplications) => currentApplications.map((item) => (
      item.id === id ? updatedApplication : item
    )))
    return updatedApplication
  }

  function deleteApplication(id) {
    setApplications((currentApplications) => currentApplications.filter((item) => item.id !== id))
  }

  useEffect(() => {
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications))
    } catch {
      // The app remains usable if browser storage is disabled or full.
    }
  }, [applications])

  useEffect(() => {
    try {
      localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders))
    } catch {
      // The app remains usable if browser storage is disabled or full.
    }
  }, [reminders])

  useEffect(() => {
    let isMounted = true

    Promise.all([getStoredResumes(), getDefaultResumeId()])
      .then(([storedResumes, defaultResumeId]) => {
        if (!isMounted) return

        const orderedResumes = [...storedResumes].sort((a, b) => b.uploadDate.localeCompare(a.uploadDate))
        const selectedDefault = defaultResumeId ?? orderedResumes.find((resume) => resume.isDefault)?.id

        setResumes((currentResumes) => {
          const storedIds = new Set(orderedResumes.map((resume) => String(resume.id)))
          const uploadsAddedDuringLoading = currentResumes.filter((resume) => (
            resume.source === 'upload' && !storedIds.has(String(resume.id))
          ))
          const samples = currentResumes.filter((resume) => resume.source !== 'upload')
          const mergedResumes = [...orderedResumes, ...uploadsAddedDuringLoading, ...samples]

          if (selectedDefault && mergedResumes.some((resume) => String(resume.id) === String(selectedDefault))) {
            return mergedResumes.map((resume) => ({
              ...resume,
              isDefault: String(resume.id) === String(selectedDefault),
            }))
          }

          return mergedResumes
        })
      })
      .catch((storageError) => {
        if (isMounted) setResumesError(storageError.message || 'Could not load saved resumes.')
      })
      .finally(() => {
        if (isMounted) setResumesLoading(false)
      })

    return () => { isMounted = false }
  }, [])

  useEffect(() => {
    let isMounted = true

    getStoredMetadataDocuments()
      .then((storedDocuments) => {
        if (!isMounted) return

        setDocuments((currentDocuments) => {
          const documentsById = new Map(storedDocuments.map((document) => [String(document.id), document]))
          currentDocuments.forEach((document) => {
            const id = String(document.id)
            if (!documentsById.has(id)) documentsById.set(id, document)
          })
          return [...documentsById.values()]
        })
      })
      .catch((storageError) => {
        if (isMounted) setDocumentsError(storageError.message || 'Could not load saved documents.')
      })
      .finally(() => {
        if (isMounted) setDocumentsLoading(false)
      })

    return () => { isMounted = false }
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = settings.theme === 'Light' ? 'light' : 'dark'
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // The app can still run when browser storage is disabled or full.
    }
  }, [settings])

  return <AppDataContext.Provider value={{ applications, setApplications, createApplication, updateApplication, deleteApplication, resumes, setResumes, resumesLoading, resumesError, documents, setDocuments, documentsLoading, documentsError, reminders, setReminders, settings, setSettings, isApplicationModalOpen, setIsApplicationModalOpen }}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData must be used inside AppDataProvider')
  return context
}
