import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { X } from 'lucide-react'
import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'
import ApplicationModal from '../components/ApplicationModal.jsx'
import { useAppData } from '../context/AppDataContext.jsx'

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { isApplicationModalOpen, setIsApplicationModalOpen } = useAppData()
  return (
    <div className="min-h-screen bg-ink">
      <Sidebar />
      {menuOpen && <div className="fixed inset-0 z-40 lg:hidden"><button aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-black/60" /><div className="absolute inset-y-0 left-0 w-72"><button aria-label="Close menu" onClick={() => setMenuOpen(false)} className="absolute right-3 top-4 z-10 rounded-lg p-2 text-slate-400"><X size={18} /></button><MobileSidebar onNavigate={() => setMenuOpen(false)} /></div></div>}
      <div className="lg:pl-64"><Topbar onMenuClick={() => setMenuOpen(true)} /><main className="mx-auto max-w-[1500px] px-4 py-7 md:px-8 md:py-9"><Outlet /></main></div>
      {isApplicationModalOpen && <ApplicationModal onClose={() => setIsApplicationModalOpen(false)} />}
    </div>
  )
}

function MobileSidebar({ onNavigate }) {
  return <div className="h-full [&>aside]:!flex [&>aside]:!static [&>aside]:!w-full"><Sidebar onNavigate={onNavigate} /></div>
}
