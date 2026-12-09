import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import ApplicationsPage from './pages/ApplicationsPage.jsx'
import ResumesPage from './pages/ResumesPage.jsx'
import AiSuggestionsPage from './pages/AiSuggestionsPage.jsx'
import DocumentsPage from './pages/DocumentsPage.jsx'
import RemindersPage from './pages/RemindersPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import { AppDataProvider } from './context/AppDataContext.jsx'

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'))

export default function App() {
  return (
    <AppDataProvider>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/resumes" element={<ResumesPage />} />
          <Route path="/ai-suggestions" element={<AiSuggestionsPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/analytics" element={<Suspense fallback={<div className="rounded-xl border border-line bg-panel p-6 text-sm text-slate-400">Loading analytics...</div>}><AnalyticsPage /></Suspense>} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppDataProvider>
  )
}
