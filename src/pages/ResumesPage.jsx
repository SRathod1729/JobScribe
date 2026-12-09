import { useEffect, useRef, useState } from 'react'
import { Check, Download, FileText, MoreHorizontal, Star, Trash2, Upload } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import { primaryButton, secondaryButton } from '../components/FormFields.jsx'
import {
  deleteStoredResume,
  getDefaultResumeId,
  getStoredResumes,
  saveDefaultResumeId,
  saveStoredResume,
} from '../services/documentStorage.js'

const supportedResumeTypes = ['pdf', 'doc', 'docx']
const maxResumeSize = 10 * 1024 * 1024

function formatFileSize(bytes) {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function formatUploadDate(date) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(date))
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `resume-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function ResumesPage() {
  const { resumes, setResumes } = useAppData()
  const input = useRef(null)
  const [uploadedResumes, setUploadedResumes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  // Keep uploaded resumes in shared app state too, so AI Suggestions can use them.
  const savedResumes = resumes

  useEffect(() => {
    let isMounted = true

    Promise.all([getStoredResumes(), getDefaultResumeId()])
      .then(([storedResumes, defaultResumeId]) => {
        if (!isMounted) return

        const orderedResumes = storedResumes.sort((a, b) => b.uploadDate.localeCompare(a.uploadDate))
        setUploadedResumes(orderedResumes)

        const selectedDefault = defaultResumeId ?? orderedResumes.find((resume) => resume.isDefault)?.id
        setResumes((items) => {
          const merged = [...orderedResumes, ...items.filter((resume) => resume.source !== 'upload')]
          return selectedDefault && merged.some((resume) => resume.id === selectedDefault)
            ? merged.map((resume) => ({ ...resume, isDefault: resume.id === selectedDefault }))
            : merged
        })
        if (selectedDefault) setUploadedResumes((items) => items.map((resume) => ({ ...resume, isDefault: resume.id === selectedDefault })))
      })
      .catch((storageError) => {
        if (isMounted) setError(storageError.message || 'Could not load saved resumes.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [setResumes])

  useEffect(() => () => {
    if (preview?.previewUrl) URL.revokeObjectURL(preview.previewUrl)
  }, [preview])

  async function addFiles(files) {
    setError('')
    const selectedFiles = Array.from(files)
    if (!selectedFiles.length) return

    setIsUploading(true)
    const newResumes = []
    const failedFiles = []

    for (const file of selectedFiles) {
      const extension = file.name.split('.').pop()?.toLowerCase()
      if (!supportedResumeTypes.includes(extension)) {
        failedFiles.push(`${file.name}: choose a PDF or Word document.`)
        continue
      }
      if (file.size > maxResumeSize) {
        failedFiles.push(`${file.name}: files must be 10 MB or smaller.`)
        continue
      }

      const alreadySaved = [...uploadedResumes, ...newResumes].some((resume) => (
        resume.name === file.name && resume.fileSize === file.size && resume.lastModified === file.lastModified
      ))
      if (alreadySaved) continue

      const uploadDate = new Date().toISOString()
      const resume = {
        id: createId(),
        name: file.name,
        size: formatFileSize(file.size),
        fileSize: file.size,
        lastModified: file.lastModified,
        updated: formatUploadDate(uploadDate),
        uploadDate,
        mimeType: file.type || 'application/octet-stream',
        blob: file.slice(0, file.size, file.type || 'application/octet-stream'),
        isDefault: savedResumes.length === 0 && newResumes.length === 0,
        source: 'upload',
      }

      try {
        await saveStoredResume(resume)
        newResumes.push(resume)
      } catch (storageError) {
        failedFiles.push(`${file.name}: ${storageError.message || 'could not save to browser storage.'}`)
      }
    }

    if (newResumes.length) {
      setUploadedResumes((items) => [...newResumes, ...items])
      setResumes((items) => [...newResumes, ...items.filter((resume) => !newResumes.some((uploaded) => uploaded.id === resume.id))])
      if (newResumes.some((resume) => resume.isDefault)) {
        try {
          await saveDefaultResumeId(newResumes.find((resume) => resume.isDefault).id)
        } catch (storageError) {
          failedFiles.push(storageError.message || 'Could not save the default resume preference.')
        }
      }
    }

    setIsUploading(false)
    if (failedFiles.length) setError(failedFiles.join(' '))
  }

  function handleFileSelection(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    addFiles(files)
  }

  async function previewResume(resume) {
    const previewUrl = resume.blob ? URL.createObjectURL(resume.blob) : null
    setPreview({ ...resume, previewUrl })
  }

  function downloadResume(resume) {
    // Demo resumes have no original file, so keep their existing downloadable sample behavior.
    const blob = resume.blob || new Blob([`JobScribe sample resume: ${resume.name}`], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = resume.name
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function makeDefault(resume) {
    const updatedUploaded = uploadedResumes.map((item) => ({ ...item, isDefault: item.id === resume.id }))
    try {
      await Promise.all([
        saveDefaultResumeId(resume.id),
        ...updatedUploaded.map(saveStoredResume),
      ])
      setUploadedResumes(updatedUploaded)
      setResumes((items) => items.map((item) => ({ ...item, isDefault: item.id === resume.id })))
    } catch (storageError) {
      setError(storageError.message || 'Could not save the default resume preference.')
    }
  }

  async function deleteResume(resume) {
    try {
      if (resume.source === 'upload') await deleteStoredResume(resume.id)

      const remainingUploads = uploadedResumes.filter((item) => item.id !== resume.id)
      const remainingResumes = resumes.filter((item) => item.id !== resume.id)
      let nextDefault = savedResumes.find((item) => item.id !== resume.id && item.isDefault)
      if (resume.isDefault && !nextDefault) nextDefault = remainingUploads[0] ?? remainingResumes[0]

      if (resume.isDefault) {
        await saveDefaultResumeId(nextDefault?.id ?? null)
        await Promise.all(remainingUploads.map((item) => saveStoredResume({ ...item, isDefault: item.id === nextDefault?.id })))
      }

      setUploadedResumes(remainingUploads.map((item) => ({ ...item, isDefault: item.id === nextDefault?.id || (nextDefault === undefined && item.isDefault) })))
      setResumes(remainingResumes.map((item) => ({ ...item, isDefault: item.id === nextDefault?.id || (nextDefault === undefined && item.isDefault) })))
      if (preview?.id === resume.id) setPreview(null)
      setError('')
    } catch (storageError) {
      setError(storageError.message || 'Could not delete this resume. Please try again.')
    }
  }

  const canShowPdf = preview?.mimeType === 'application/pdf'

  return <div>
    <PageHeader eyebrow="Your materials" title="My resumes" description="Keep tailored versions of your resume ready for every opportunity." action={<button type="button" disabled={isUploading} className={primaryButton} onClick={() => input.current?.click()}><Upload size={16} />{isUploading ? 'Saving resumes...' : 'Upload resume'}</button>} />
    <input ref={input} type="file" accept=".pdf,.doc,.docx" multiple className="hidden" onChange={handleFileSelection} />
    {error && <div role="alert" className="mb-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
    <button type="button" onClick={() => input.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files) }} className="mb-5 flex w-full flex-col items-center rounded-xl border border-dashed border-slate-700 bg-panel/60 px-5 py-8 text-center transition hover:border-accent/60 hover:bg-panel"><span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-blue-300"><Upload size={20} /></span><span className="text-sm font-medium text-slate-200">Drop your resume here, or browse files</span><span className="mt-1 text-xs text-slate-500">PDF or Word document, up to 10 MB</span></button>
    <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold text-slate-200">Saved resumes <span className="ml-1 text-xs font-normal text-slate-500">({savedResumes.length})</span></h2><span className="text-xs text-slate-500">Sorted by recent</span></div>
    {isLoading ? <div role="status" className="rounded-xl border border-line bg-panel p-6 text-sm text-slate-400">Loading saved resumes...</div>
      : !savedResumes.length ? <EmptyState title="No resumes uploaded" description="Upload a resume to preview and manage it here." />
        : <div className="grid gap-3 md:grid-cols-2">{savedResumes.map((resume) => <article key={resume.id} className="rounded-xl border border-line bg-panel p-4 sm:p-5"><div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-400/10 text-blue-300"><FileText size={20} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate text-sm font-medium text-slate-200">{resume.name}</h3>{resume.isDefault && <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">Default</span>}</div><p className="mt-1 text-xs text-slate-500">{resume.size} · Updated {resume.updated}</p></div><button type="button" aria-label="More resume actions" className="rounded-md p-1 text-slate-500 hover:bg-white/5"><MoreHorizontal size={18} /></button></div><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => previewResume(resume)} className={secondaryButton}><FileText size={14} />Preview</button><button type="button" onClick={() => downloadResume(resume)} className={secondaryButton}><Download size={14} />Download</button><button type="button" onClick={() => makeDefault(resume)} className={secondaryButton}>{resume.isDefault ? <Check size={14} /> : <Star size={14} />}{resume.isDefault ? 'Default' : 'Make default'}</button><button type="button" aria-label={`Delete ${resume.name}`} onClick={() => deleteResume(resume)} className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15} /></button></div></article>)}</div>}
    {preview && <Modal title="Resume preview" onClose={() => setPreview(null)}><div className="overflow-hidden rounded-lg border border-line bg-field">
      {canShowPdf && preview.previewUrl ? <iframe title={`Preview ${preview.name}`} src={preview.previewUrl} className="h-[65vh] w-full" />
        : <div className="grid min-h-64 place-items-center p-6 text-center"><div><FileText size={38} className="mx-auto text-blue-300" /><h3 className="mt-4 text-sm font-medium">{preview.name}</h3><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">{preview.blob ? 'This file type cannot be previewed in the browser. Download the saved file to view it.' : 'This is a sample resume. Upload a PDF or Word document to preview its original file.'}</p></div></div>}
    </div><button type="button" onClick={() => downloadResume(preview)} className={`${primaryButton} mt-4 w-full`}><Download size={15} />Download resume</button></Modal>}
  </div>
}
