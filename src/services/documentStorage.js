const DATABASE_NAME = 'jobScribeDocuments'
const DATABASE_VERSION = 3
const DOCUMENTS_STORE = 'documents'
const RESUMES_STORE = 'resumes'
const RESUME_PREFERENCES_STORE = 'resumePreferences'

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('This browser does not support local document storage.'))
      return
    }

    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result
      const documents = database.objectStoreNames.contains(DOCUMENTS_STORE)
        ? request.transaction.objectStore(DOCUMENTS_STORE)
        : database.createObjectStore(DOCUMENTS_STORE, { keyPath: 'id' })
      if (!documents.indexNames.contains('source')) documents.createIndex('source', 'source', { unique: false })
      if (!database.objectStoreNames.contains(RESUMES_STORE)) database.createObjectStore(RESUMES_STORE, { keyPath: 'id' })
      if (!database.objectStoreNames.contains(RESUME_PREFERENCES_STORE)) database.createObjectStore(RESUME_PREFERENCES_STORE, { keyPath: 'id' })
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open document storage.'))
    request.onblocked = () => reject(new Error('Document storage is busy. Close other JobScribe tabs and try again.'))
  })
}

async function withStore(storeName, mode, action) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode)
    const store = transaction.objectStore(storeName)
    let result

    try {
      result = action(store)
    } catch (error) {
      database.close()
      reject(error)
      return
    }

    transaction.oncomplete = () => {
      database.close()
      resolve(result?.result)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error || result?.error || new Error('Could not update document storage.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error || new Error('Document storage request was cancelled.'))
    }
  })
}

export function getStoredDocuments() {
  return withStore(DOCUMENTS_STORE, 'readonly', (store) => store.getAll())
}

export function getStoredMetadataDocuments() {
  return withStore(DOCUMENTS_STORE, 'readonly', (store) => store.index('source').getAll('metadata'))
}

export function saveStoredDocument(document) {
  return withStore(DOCUMENTS_STORE, 'readwrite', (store) => store.put(document))
}

export function deleteStoredDocument(id) {
  return withStore(DOCUMENTS_STORE, 'readwrite', (store) => store.delete(id))
}

export function getStoredResumes() {
  return withStore(RESUMES_STORE, 'readonly', (store) => store.getAll())
}

export function saveStoredResume(resume) {
  return withStore(RESUMES_STORE, 'readwrite', (store) => store.put(resume))
}

export function deleteStoredResume(id) {
  return withStore(RESUMES_STORE, 'readwrite', (store) => store.delete(id))
}

export function getDefaultResumeId() {
  return withStore(RESUME_PREFERENCES_STORE, 'readonly', (store) => store.get('default'))
    .then((preference) => preference?.resumeId ?? null)
}

export function saveDefaultResumeId(resumeId) {
  return withStore(RESUME_PREFERENCES_STORE, 'readwrite', (store) => store.put({ id: 'default', resumeId }))
}
