import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, File, FileText, Image, Plus, Search, Trash2, Upload, X } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../components/FormFields.jsx'
import { deleteStoredDocument, getStoredDocuments, saveStoredDocument } from '../services/documentStorage.js'
import { validateUploadedFile } from '../services/fileValidation.js'

const types = ['Cover letter', 'Interview notes', 'Portfolio', 'Other']
const supportedExtensions = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'png', 'jpg', 'jpeg', 'webp']
const maxFileSize = 25 * 1024 * 1024

function getCategory(fileName) {
  const name = fileName.toLowerCase()
  if (name.includes('resume') || name.includes('cv')) return 'Resume'
  if (name.includes('cover') || name.includes('letter')) return 'Cover letter'
  if (name.includes('interview') || name.includes('notes')) return 'Interview notes'
  if (name.includes('portfolio')) return 'Portfolio'
  return 'Other'
}

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatUploadDate(date) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(date))
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `document-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function DocumentsPage() {
  const { documents, setDocuments, documentsLoading, documentsError } = useAppData()
  const [searchParams] = useSearchParams()
  const fileInput = useRef(null)
  const [uploadedDocuments, setUploadedDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [isSavingMetadata, setIsSavingMetadata] = useState(false)
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'Other' })
  const [deleteId, setDeleteId] = useState(null)
  const [previewDocument, setPreviewDocument] = useState(null)
  const [previewText, setPreviewText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setQuery(searchParams.get('search') ?? '')
  }, [searchParams])

  useEffect(() => {
    let isMounted = true

    getStoredDocuments()
      .then((savedDocuments) => {
        if (isMounted) {
          const uploads = savedDocuments
            .filter((document) => document.source === 'upload')
            .sort((a, b) => String(b.uploadDate ?? '').localeCompare(String(a.uploadDate ?? '')))
          setUploadedDocuments(uploads)
        }
      })
      .catch((storageError) => {
        if (isMounted) setError(storageError.message || 'Could not load saved files.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [])

  useEffect(() => () => {
    if (previewDocument?.url) URL.revokeObjectURL(previewDocument.url)
  }, [previewDocument])

  const allDocuments = useMemo(() => [...uploadedDocuments, ...documents], [uploadedDocuments, documents])
  const visible = useMemo(() => allDocuments.filter((doc) => (
    `${doc.name} ${doc.type}`.toLowerCase().includes(query.trim().toLowerCase())
  )), [allDocuments, query])

  async function addFile(file) {
    setError('')
    if (!file) return

    setIsUploading(true)
    try {
      if (file.size > maxFileSize) {
        setError('Files must be 25 MB or smaller. Choose a smaller file and try again.')
        return
      }

      const validation = await validateUploadedFile(file, supportedExtensions)
      if (!validation.valid) {
        setError(`${file.name}: ${validation.error}`)
        return
      }

      const uploadDate = new Date().toISOString()
      const savedDocument = {
        id: makeId(),
        name: file.name,
        type: getCategory(file.name),
        size: formatFileSize(file.size),
        fileSize: file.size,
        updated: formatUploadDate(uploadDate),
        uploadDate,
        mimeType: validation.mimeType,
        blob: file.slice(0, file.size, validation.mimeType),
        source: 'upload',
      }

      await saveStoredDocument(savedDocument)
      setUploadedDocuments((items) => [savedDocument, ...items.filter((item) => String(item.id) !== String(savedDocument.id))])
    } catch (storageError) {
      setError(storageError.message || 'The file could not be saved. Check your available browser storage and try again.')
    } finally {
      setIsUploading(false)
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    addFile(file)
  }

  async function saveDocument(event) {
    event.preventDefault()
    if (!form.name.trim()) return

    const uploadDate = new Date().toISOString()
    const savedDocument = {
      ...form,
      id: makeId(),
      size: '—',
      updated: formatUploadDate(uploadDate),
      uploadDate,
      source: 'metadata',
    }

    setIsSavingMetadata(true)
    setError('')
    try {
      await saveStoredDocument(savedDocument)
      setDocuments((items) => [savedDocument, ...items.filter((item) => String(item.id) !== String(savedDocument.id))])
      setAdding(false)
      setForm({ name: '', type: 'Other' })
    } catch (storageError) {
      setError(storageError.message || 'The document could not be saved. Please try again.')
    } finally {
      setIsSavingMetadata(false)
    }
  }

  async function openPreview(document) {
    if (!document.blob) return

    const validation = await validateUploadedFile({
      name: document.name,
      type: document.mimeType,
      arrayBuffer: () => document.blob.arrayBuffer(),
    }, supportedExtensions)

    if (!validation.valid) {
      setError(`${validation.error} Use Download to save the file instead.`)
      return
    }

    let previewKind = 'download'
    let url = null
    let text = ''

    if (['png', 'jpg', 'jpeg', 'webp'].includes(validation.extension)) {
      previewKind = 'image'
      url = URL.createObjectURL(new Blob([document.blob], { type: validation.mimeType }))
    } else if (validation.extension === 'pdf') {
      previewKind = 'pdf'
      url = URL.createObjectURL(new Blob([document.blob], { type: validation.mimeType }))
    } else if (validation.extension === 'txt') {
      previewKind = 'text'
      text = await document.blob.text()
    }

    setPreviewText(text)
    setPreviewDocument({ ...document, mimeType: validation.mimeType, previewKind, url })
  }

  function downloadDocument(document) {
    if (!document.blob) return
    const url = URL.createObjectURL(document.blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = document.name
    link.style.display = 'none'
    window.document.body.appendChild(link)
    link.click()
    window.setTimeout(() => {
      link.remove()
      URL.revokeObjectURL(url)
    }, 60_000)
  }

  async function confirmDelete() {
    const selectedDocument = allDocuments.find((document) => String(document.id) === String(deleteId))
    try {
      if (selectedDocument?.source === 'upload' || selectedDocument?.source === 'metadata') {
        await deleteStoredDocument(selectedDocument.id)
      }
      setUploadedDocuments((items) => items.filter((document) => String(document.id) !== String(deleteId)))
      setDocuments((items) => items.filter((document) => String(document.id) !== String(deleteId)))
      if (previewDocument?.id === deleteId) setPreviewDocument(null)
      setDeleteId(null)
      setError('')
    } catch (storageError) {
      setError(storageError.message || 'The file could not be deleted. Please try again.')
    }
  }

  return <div>
    <PageHeader eyebrow="Your library" title="Documents" description="Keep the files that support your applications organized in one place." action={<>
      <button type="button" disabled={isUploading} className={secondaryButton} onClick={() => fileInput.current?.click()}><Upload size={15} />{isUploading ? 'Saving file...' : 'Upload file'}</button>
      <button type="button" className={primaryButton} onClick={() => setAdding(true)}><Plus size={16} />Add document</button>
    </>} />

    <input ref={fileInput} type="file" accept={supportedExtensions.map((extension) => `.${extension}`).join(',')} className="hidden" onChange={handleFileChange} />
    {(error || documentsError) && <div role="alert" className="mb-4 flex items-start justify-between gap-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"><p>{error || documentsError}</p><button type="button" aria-label="Dismiss error" onClick={() => setError('')}><X size={16} /></button></div>}
    <div className="relative mb-4 max-w-lg"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input aria-label="Search documents" className={`${inputClass} mt-0 pl-9`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents..." /></div>

    {documentsLoading || isLoading ? <div role="status" className="rounded-xl border border-line bg-panel p-6 text-sm text-slate-400">Loading saved documents...</div>
      : !visible.length ? <EmptyState title={query ? 'No matching documents' : 'No documents yet'} description={query ? 'Try a different search term.' : 'Add or upload a job search document to get started.'} />
        : <div className="overflow-hidden rounded-xl border border-line bg-panel">
          <div className="hidden grid-cols-[minmax(0,1fr)_150px_100px_120px_120px] gap-4 border-b border-line px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid"><span>Name</span><span>Category</span><span>File size</span><span>Uploaded</span><span className="text-right">Actions</span></div>
          <div className="divide-y divide-line">{visible.map((doc) => <article key={doc.id} className="flex items-center gap-3 px-4 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_150px_100px_120px_120px] sm:gap-4 sm:px-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-400/10 text-blue-300">{doc.type === 'Portfolio' ? <Image size={18} /> : doc.type.toLowerCase().includes('notes') ? <File size={18} /> : <FileText size={18} />}</span>
            <span className="min-w-0 flex-1 sm:min-w-0"><strong className="block truncate text-sm font-medium text-slate-200">{doc.name}</strong><small className="text-xs text-slate-500 sm:hidden">{doc.type} · {doc.size}</small></span>
            <span className="hidden text-xs text-slate-400 sm:block">{doc.type}</span><span className="hidden text-xs text-slate-400 sm:block">{doc.size}</span><span className="hidden text-xs text-slate-400 sm:block">{doc.updated}</span>
            <span className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0 sm:justify-end">
              {doc.blob && <><button type="button" aria-label={`Preview ${doc.name}`} title="Preview" onClick={() => openPreview(doc)} className="rounded-md p-2 text-slate-500 hover:bg-blue-400/10 hover:text-blue-300"><FileText size={15} /></button><button type="button" aria-label={`Download ${doc.name}`} title="Download" onClick={() => downloadDocument(doc)} className="rounded-md p-2 text-slate-500 hover:bg-blue-400/10 hover:text-blue-300"><Download size={15} /></button></>}
              <button type="button" aria-label={`Delete ${doc.name}`} onClick={() => setDeleteId(doc.id)} className="rounded-md p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15} /></button>
            </span>
          </article>)}</div>
        </div>}

    {adding && <Modal title="Add a document" onClose={() => setAdding(false)}><form onSubmit={saveDocument} className="space-y-4"><label className={labelClass}>Document name<input autoFocus required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Product cover letter" /></label><label className={labelClass}>Category<select className={inputClass} value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>{types.map((type) => <option key={type}>{type}</option>)}</select></label><div className="flex justify-end gap-2"><button type="button" className={secondaryButton} disabled={isSavingMetadata} onClick={() => setAdding(false)}>Cancel</button><button type="submit" disabled={isSavingMetadata} className={primaryButton}>{isSavingMetadata ? 'Saving...' : 'Add document'}</button></div></form></Modal>}
    {deleteId !== null && <Modal title="Delete document?" onClose={() => setDeleteId(null)}><p className="text-sm text-slate-400">This document will be removed from your library.</p><div className="mt-5 flex justify-end gap-2"><button type="button" className={secondaryButton} onClick={() => setDeleteId(null)}>Cancel</button><button type="button" className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white" onClick={confirmDelete}>Delete</button></div></Modal>}
    {previewDocument && <Modal title={previewDocument.name} onClose={() => setPreviewDocument(null)}><div className="min-h-48 overflow-hidden rounded-lg border border-line bg-main">
      {previewDocument.previewKind === 'image' ? <img src={previewDocument.url} alt={previewDocument.name} className="mx-auto max-h-[65vh] max-w-full object-contain" />
        : previewDocument.previewKind === 'pdf' ? <iframe title={`Preview ${previewDocument.name}`} src={previewDocument.url} sandbox="" className="h-[65vh] w-full" />
          : previewDocument.previewKind === 'text' ? <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap break-words p-4 text-sm text-slate-200">{previewText}</pre>
            : <div className="p-6 text-sm text-slate-400">Preview is not available for this file type. Download the file to open it.</div>}
    </div><div className="mt-4 flex justify-end"><button type="button" className={primaryButton} onClick={() => downloadDocument(previewDocument)}><Download size={15} />Download file</button></div></Modal>}
  </div>
}
