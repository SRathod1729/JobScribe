import { useEffect, useState } from 'react'
import { Bell, Check, Moon, Save, Sun, UserRound } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { inputClass, labelClass, primaryButton } from '../components/FormFields.jsx'

export default function SettingsPage() {
  const { settings, setSettings } = useAppData()
  const [profile, setProfile] = useState({ name: settings.name, email: settings.email, role: settings.role })
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setProfile({ name: settings.name, email: settings.email, role: settings.role })
  }, [settings.name, settings.email, settings.role])

  function updateProfile(field, value) {
    setProfile((current) => ({ ...current, [field]: value }))
    setError('')
    setSaved(false)
  }

  function saveProfile(event) {
    event.preventDefault()
    const cleanProfile = {
      name: profile.name.trim(),
      email: profile.email.trim(),
      role: profile.role.trim(),
    }

    if (!cleanProfile.name || !cleanProfile.email || !cleanProfile.role) {
      setError('Please fill in your name, email address, and current role.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanProfile.email)) {
      setError('Enter a valid email address, such as name@example.com.')
      return
    }

    setSettings((current) => ({ ...current, ...cleanProfile }))
    setProfile(cleanProfile)
    setError('')
    setSaved(true)
  }

  function updatePreference(name, value) {
    setSettings((current) => ({ ...current, [name]: value }))
  }

  return (
    <div>
      <PageHeader
        eyebrow="Make it yours"
        title="Settings"
        description="Manage your profile, appearance, and notification preferences."
      />

      <div className="max-w-3xl space-y-5">
        <form onSubmit={saveProfile} noValidate className="rounded-xl border border-line bg-panel p-5 sm:p-6">
          <SectionHeading icon={UserRound} title="Profile" description="Your details shown across JobScribe." />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Full name
              <input
                required
                autoComplete="name"
                className={inputClass}
                value={profile.name}
                onChange={(event) => updateProfile('name', event.target.value)}
                placeholder="Your name"
              />
            </label>
            <label className={labelClass}>
              Email address
              <input
                required
                type="email"
                autoComplete="email"
                className={inputClass}
                value={profile.email}
                onChange={(event) => updateProfile('email', event.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Current role
              <input
                required
                className={inputClass}
                value={profile.role}
                onChange={(event) => updateProfile('role', event.target.value)}
                placeholder="Your current role or target role"
              />
            </label>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="submit" className={primaryButton}><Save size={15} />Save Changes</button>
            {saved && <span role="status" className="flex items-center gap-1.5 text-xs text-emerald-300"><Check size={14} />Profile changes saved</span>}
            {error && <p role="alert" className="w-full text-xs text-rose-300">{error}</p>}
          </div>
        </form>

        <section className="rounded-xl border border-line bg-panel p-5 sm:p-6">
          <SectionHeading icon={settings.theme === 'Dark' ? Moon : Sun} title="Appearance" description="Choose the color theme for every page." />
          <div className="grid gap-3 sm:grid-cols-2">
            {[{ name: 'Dark', icon: Moon }, { name: 'Light', icon: Sun }].map(({ name, icon: Icon }) => (
              <button
                type="button"
                key={name}
                aria-pressed={settings.theme === name}
                onClick={() => updatePreference('theme', name)}
                className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${settings.theme === name ? 'border-accent/60 bg-accent/5' : 'border-line hover:bg-white/[.02]'}`}
              >
                <Icon size={17} className={settings.theme === name ? 'text-blue-300' : 'text-slate-400'} />
                <span className="text-sm text-slate-200">{name}</span>
                <span className="ml-auto h-4 w-4 rounded-full border border-line">
                  {settings.theme === name && <span className="m-[3px] block h-2 w-2 rounded-full bg-accent" />}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">Theme changes apply immediately and are saved on this device.</p>
        </section>

        <section className="rounded-xl border border-line bg-panel p-5 sm:p-6">
          <SectionHeading icon={Bell} title="Notifications" description="Choose which updates you want to receive." />
          <div className="divide-y divide-line">
            <NotificationToggle
              title="Application updates"
              description="Get notified when an application status changes."
              checked={settings.emailUpdates}
              onChange={(checked) => updatePreference('emailUpdates', checked)}
            />
            <NotificationToggle
              title="Follow-up reminders"
              description="Receive a reminder when a follow-up date is coming up."
              checked={settings.reminderNotifications}
              onChange={(checked) => updatePreference('reminderNotifications', checked)}
            />
            <NotificationToggle
              title="Weekly summary"
              description="Get a weekly overview of your job search."
              checked={settings.weeklySummary}
              onChange={(checked) => updatePreference('weeklySummary', checked)}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Preference changes are saved automatically on this device.</p>
        </section>
      </div>
    </div>
  )
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-blue-300"><Icon size={17} /></span>
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  )
}

function NotificationToggle({ title, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-4 py-4">
      <span className="min-w-0 flex-1">
        <strong className="block text-sm font-medium text-slate-200">{title}</strong>
        <small className="mt-1 block text-xs text-slate-500">{description}</small>
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-blue-500" />
    </label>
  )
}
