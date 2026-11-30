import { useState } from 'react'
import { signInWithGoogle } from '../firebase'
import { Icon } from '../components/ui'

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

  // Only the four sections of the app and the Google button, on a calm light-green background.
  // The colors are fixed (not theme tokens): this page looks the same whatever theme is picked.
  return (
    <main className="relative min-h-screen overflow-hidden grid place-items-center px-6"
      style={{ background: 'linear-gradient(160deg, #f4fbf6 0%, #e5f3ea 50%, #d5ecdd 100%)' }}>
      <div aria-hidden="true" className="absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-60 animate-breathe" style={{ background: '#c9e8d4' }} />
      <div aria-hidden="true" className="absolute -bottom-40 -right-24 w-[32rem] h-[32rem] rounded-full blur-3xl opacity-50 animate-breathe" style={{ background: '#b9dfc7', animationDelay: '2s' }} />

      <div className="relative flex flex-col items-center gap-12 sm:gap-14 animate-fade-up">
        <h1 className="sr-only">Time-Plan: sign in</h1>
        <ul className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-y-1 sm:gap-x-7 text-[2.5rem] sm:text-5xl lg:text-6xl leading-tight tracking-tight"
          style={{ fontFamily: '"Fraunces", Georgia, serif', fontWeight: 400, color: '#24513d' }}>
          {['Timer', 'Tasks', 'Timesheet', 'Reports'].map((w, i) => (
            <li key={w} className="flex items-center gap-x-5 sm:gap-x-7">
              {i > 0 && <span aria-hidden="true" className="hidden sm:block w-2 h-2 rounded-full" style={{ background: '#8cc0a0' }} />}
              {w}
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-4">
          <button type="button" onClick={signIn} disabled={busy}
            className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold shadow-[0_6px_24px_rgba(36,81,61,0.15)] ring-1 ring-black/5 transition hover:shadow-[0_10px_30px_rgba(36,81,61,0.22)] hover:-translate-y-px active:translate-y-0 disabled:opacity-70"
            style={{ color: '#1f2d26' }}>
            {busy ? <Icon name="progress_activity" className="animate-spin text-[20px]" /> : <GoogleMark />}
            Continue with Google
          </button>
          {error && <p className="max-w-sm text-center text-sm animate-fade-up" style={{ color: '#9b3b32' }} role="alert">{error}</p>}
        </div>
      </div>
    </main>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  )
}
