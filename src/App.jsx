import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, missingConfig } from './firebase'
import AuthPage from './pages/AuthPage'
import TimerPage from './pages/TimerPage'
import TimesheetPage from './pages/TimesheetPage'
import AdminPage from './pages/AdminPage'
import TasksPage from './pages/TasksPage'
import ReportsPage from './pages/ReportsPage'
import { checkAdmin, saveProfile } from './entries'
import { ToastProvider } from './components/toast'
import { Card, Icon } from './components/ui'
import ThemeSwitcher from './components/ThemeSwitcher'
import Sidebar from './components/Sidebar'

export const ORG = 'Vicharanashala Lab for Education Design'

export default function App() {
  if (missingConfig.length) return <SetupNeeded missing={missingConfig} />
  return <ToastProvider><LoggedApp /></ToastProvider>
}

function SetupNeeded({ missing }) {
  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <Card className="p-7 space-y-3">
        <h1 className="text-2xl font-bold">Time-Plan isn't configured yet</h1>
        <p className="text-sm text-on-surface-variant">These Firebase environment variables were not set when the app was built:</p>
        <ul className="text-sm list-disc pl-5">{missing.map((k) => <li key={k}><code>{k}</code></li>)}</ul>
        <p className="text-xs text-on-surface-variant">Add them in Vercel → Project → Settings → Environment Variables, then redeploy.</p>
      </Card>
    </main>
  )
}

const NAV = [
  ['/', 'Timer', 'timer'],
  ['/tasks', 'Tasks', 'checklist'],
  ['/timesheet', 'Timesheet', 'calendar_month'],
  ['/reports', 'Reports', 'insights'],
]

const SIDEBAR_KEY = 'vilog.sidebar'

function LoggedApp() {
  const [user, setUser] = useState(undefined)
  const [adminUid, setAdminUid] = useState(null)
  const [menu, setMenu] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === 'collapsed')
  const location = useLocation()
  const isAdmin = !!user && adminUid === user.uid

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  useEffect(() => {
    if (!user) return
    saveProfile(user).catch(() => {})
    checkAdmin().then((ok) => ok && setAdminUid(user.uid))
  }, [user])

  useEffect(() => { localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded') }, [collapsed])

  // Mobile drawer: close on Escape, and don't scroll the page behind it
  useEffect(() => {
    if (!menu) return
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [menu])

  if (user === undefined) {
    return <div className="min-h-screen grid place-items-center text-on-surface-variant"><Icon name="progress_activity" className="animate-spin text-3xl text-primary" /></div>
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="h-16 px-4 sm:px-6 lg:px-10 2xl:px-14 flex items-center justify-between border-b border-outline-variant/30 bg-surface-container-lowest/85 backdrop-blur">
          <Brand />
          <ThemeSwitcher />
        </header>
        <main className="flex-1 flex items-center px-4 sm:px-6 lg:px-10 2xl:px-14 py-8 animate-fade-up">
          <div className="w-full"><AuthPage /></div>
        </main>
      </div>
    )
  }

  const nav = isAdmin ? [...NAV, ['/admin', 'Team', 'groups']] : NAV
  const sidebarProps = { nav, user, org: ORG, onSignOut: () => signOut(auth) }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className={`hidden lg:block sticky top-0 z-40 h-screen bg-surface-container-lowest border-r border-outline-variant/30 transition-[width] duration-200 ${collapsed ? 'w-[76px]' : 'w-64'}`}>
        <Sidebar {...sidebarProps} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="lg:hidden sticky top-0 z-50 h-14 px-4 sm:px-6 flex items-center justify-between gap-3 bg-surface-container-lowest/85 backdrop-blur border-b border-outline-variant/30">
        <Brand />
        <button className="p-2 rounded-lg hover:bg-surface-container" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}>
          <Icon name="menu" />
        </button>
      </header>

      {/* Mobile / tablet drawer */}
      {menu && (
        <div className="lg:hidden fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-surface-container-lowest shadow-xl animate-slide-in-left">
            <button className="absolute top-4 right-3 p-1.5 rounded-lg hover:bg-surface-container z-10" onClick={() => setMenu(false)} aria-label="Close menu">
              <Icon name="close" />
            </button>
            <Sidebar {...sidebarProps} onNavigate={() => setMenu(false)} />
          </div>
        </div>
      )}

      <main className="min-w-0">
        <div key={location.pathname} className="px-4 sm:px-6 lg:px-10 2xl:px-14 py-6 lg:py-8 animate-fade-up">
          <Routes>
            <Route path="/" element={<TimerPage user={user} />} />
            <Route path="/tasks" element={<TasksPage user={user} />} />
            <Route path="/timesheet" element={<TimesheetPage user={user} />} />
            <Route path="/reports" element={<ReportsPage user={user} />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function Brand() {
  return (
    <NavLink to="/" className="flex items-center gap-3 min-w-0">
      <span className="w-8 h-8 rounded-lg bg-primary text-on-primary grid place-items-center flex-shrink-0">
        <Icon name="schedule" className="text-[18px]" />
      </span>
      <span className="flex flex-col min-w-0">
        <span className="font-headline font-bold text-base tracking-tight leading-none">Time-Plan</span>
        <span className="text-[11px] font-medium text-on-surface-variant leading-tight mt-0.5 hidden sm:block truncate">{ORG}</span>
      </span>
    </NavLink>
  )
}
