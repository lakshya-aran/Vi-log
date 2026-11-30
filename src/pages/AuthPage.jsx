import { useState } from 'react'
import { signInWithGoogle } from '../firebase'
import { ORG } from '../App'
import { Card, Icon, Ring, btn } from '../components/ui'

const closed = 'The Google sign-in window was closed before you finished. Try again when you are ready.'
const messages = {
  'auth/popup-closed-by-user': closed,
  'auth/cancelled-popup-request': closed,
  'auth/popup-blocked': 'Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.',
  'auth/unauthorized-domain': "This address isn't allowed to sign in yet. Ask the admin to add it in Firebase (Authentication → Settings → Authorized domains).",
  'auth/network-request-failed': "Couldn't reach Google. Check your connection and try again.",
  'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.',
}

function messageFor(err) {
  if (err.code === 'auth/account-exists-with-different-credential') {
    const email = err.customData?.email
    return `An account for ${email || 'this email'} already exists with a different sign-in method, so Google sign-in couldn't be linked to it. Ask the admin to move it over. No new account was created.`
  }
  return messages[err.code] || `Sign-in failed (${err.code || err.message}). Try again.`
}

export default function AuthPage() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn() {
    setError('')
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(messageFor(err))
      setBusy(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-10 xl:gap-20 items-center py-6 xl:px-8 2xl:px-16">
      <div className="flex flex-col gap-4 sm:gap-6 xl:gap-8">
        <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />{ORG}
        </div>
        <h1 className="text-4xl sm:text-5xl xl:text-6xl 2xl:text-7xl font-extrabold tracking-tight leading-[1.05]">Calm, focused<br /><span className="text-primary">time tracking.</span></h1>
        <p className="text-on-surface-variant max-w-md xl:max-w-lg xl:text-lg">Plan your tasks, run focused Pomodoro sessions, and see where your week went — all in one place.</p>
        <div className="hidden sm:flex items-center gap-6">
          <Ring value={0.68} size={120} stroke={10} glow label="Example progress ring">
            <span className="font-headline font-extrabold text-xl text-secondary tabular-nums">17:02</span>
          </Ring>
          <ul className="space-y-2 text-sm">
            {[['timer', 'One-click timer with auto-saved notes'], ['checklist', 'Tasks you can time directly'], ['insights', 'Weekly timesheet, trends and PDF reports']].map(([i, t]) => (
              <li key={t} className="flex items-center gap-2"><Icon name={i} className="text-primary text-[18px]" />{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <Card className="p-7 sm:p-8 xl:p-10 shadow-md w-full max-w-md xl:max-w-lg mx-auto">
        <h2 className="text-2xl font-bold">Welcome</h2>
        <p className="text-sm text-on-surface-variant mt-1 mb-6">Sign in to Time-Plan with your Google account.</p>
        {error && <p className="mb-4 text-xs font-medium text-tertiary bg-tertiary/10 px-3 py-2 rounded-lg animate-fade-up" role="alert">{error}</p>}
        <button type="button" className={`${btn.primary} w-full py-3`} disabled={busy} onClick={signIn}>
          {busy ? <Icon name="progress_activity" className="animate-spin text-[18px]" /> : <GoogleMark />}
          Continue with Google
        </button>
        <p className="text-xs text-on-surface-variant mt-5 text-center">Used an email and password before? Choose the Google account with that same email and your entries, tasks and goals carry over.</p>
      </Card>
    </div>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true" className="bg-white rounded-full p-[1px]">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  )
}
