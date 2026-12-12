import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export class ApplicationApiError extends Error {
  constructor(message, status = null, responseData = null) {
    super(message)
    this.name = 'ApplicationApiError'
    this.status = status
    this.responseData = responseData
  }
}

function getErrorMessage(error) {
  const responseData = error.response?.data
  if (responseData?.message) return responseData.message
  if (responseData?.error) return responseData.error
  if (error.response?.status === 422) return 'Some applications could not be processed.'
  if (error.response) return 'The application request could not be completed.'
  return 'Could not connect to the JobScribe API. Check that the backend is running.'
}

async function requestApi(request) {
  try {
    const response = await request()
    return response.data
  } catch (error) {
    throw new ApplicationApiError(
      getErrorMessage(error),
      error.response?.status ?? null,
      error.response?.data ?? null,
    )
  }
}

function toDateOnly(value) {
  if (typeof value !== 'string' && !(value instanceof Date)) return ''
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export function normalizeApplication(application) {
  if (!application || typeof application !== 'object') {
    throw new ApplicationApiError('The API returned an invalid application.')
  }

  const id = application._id ?? application.id
  if (id === undefined || id === null || String(id).trim() === '') {
    throw new ApplicationApiError('The API response did not include an application ID.')
  }

  const normalized = {
    ...application,
    id: String(id),
    company: application.company ?? application.companyName ?? '',
    title: application.jobTitle ?? application.title ?? application.role ?? '',
    status: application.status ?? 'Applied',
    date: toDateOnly(application.appliedDate ?? application.date),
    location: typeof application.location === 'string' ? application.location : '',
    url: typeof application.url === 'string' ? application.url : '',
  }

  delete normalized._id
  delete normalized.jobTitle
  delete normalized.appliedDate
  return normalized
}

export function toApplicationApiPayload(application) {
  const payload = {
    company: application.company,
    jobTitle: application.title ?? application.jobTitle,
    status: application.status,
    appliedDate: application.date ?? application.appliedDate,
    location: application.location ?? '',
    url: application.url ?? '',
    jobType: application.jobType,
    jobDescription: application.jobDescription,
    notes: application.notes,
  }

  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined))
}

export async function getApplications() {
  const applications = await requestApi(() => apiClient.get('/applications'))
  if (!Array.isArray(applications)) {
    throw new ApplicationApiError('The API returned an invalid applications list.')
  }
  return applications.map(normalizeApplication)
}

export async function getApplication(id) {
  const application = await requestApi(() => apiClient.get(`/applications/${encodeURIComponent(id)}`))
  return normalizeApplication(application)
}

export async function createApplication(application) {
  const created = await requestApi(() => apiClient.post(
    '/applications',
    toApplicationApiPayload(application),
  ))
  return normalizeApplication(created)
}

export async function updateApplication(id, application) {
  const updated = await requestApi(() => apiClient.put(
    `/applications/${encodeURIComponent(id)}`,
    toApplicationApiPayload(application),
  ))
  return normalizeApplication(updated)
}

export async function deleteApplication(id) {
  return requestApi(() => apiClient.delete(`/applications/${encodeURIComponent(id)}`))
}

// This function is available for the planned migration flow but is not called automatically.
export async function migrateApplications(clientId, records) {
  return requestApi(() => apiClient.post('/applications/migrate', { clientId, records }))
}
