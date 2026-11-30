import { useEffect, useRef, useState } from 'react'
import { saveDraft, startTimer, stopTimer, watchRunning, deleteEntry } from '../entries'
import { watchTasks } from '../tasks'
import { clock, formatTime } from '../format'
import { POMODORO_MIN } from '../stats'
import { useActions, useNow } from '../hooks'
import { Card, Icon, PageHeader, Ring, btn, field, labelCls } from '../components/ui'

const POMO_MS = POMODORO_MIN * 60000

export default function TimerPage({ user }) {
  const actions = useActions(user.uid)
  const [running, setRunning] = useState(undefined)
  const [tasks, setTasks] = useState([])
  const [focus, setFocus] = useState(false)
  const now = useNow(1000)

  useEffect(() => watchRunning(user.uid, setRunning), [user.uid])
  useEffect(() => watchTasks(user.uid, setTasks), [user.uid]) // for the running task's title

  const live = running ? Math.max(0, now - running.startedAt) : 0
  const runningTask = running?.taskId ? tasks.find((t) => t.id === running.taskId) : null
  const firstName = user.displayName ? user.displayName.split(' ')[0] : user.email.split('@')[0]
  const today = new Date(now).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })

  // Nudge for a break each time a Pomodoro completes
  const pomos = running ? Math.floor(live / POMO_MS) : 0
  const lastPomo = useRef(null)
  useEffect(() => {
    if (!running) { lastPomo.current = null; return }
    if (lastPomo.current !== null && pomos > lastPomo.current) {
      actions.toast({ message: `Pomodoro ${pomos} complete. Take a 5-minute break.`, icon: 'self_improvement', ms: 8000 })
    }
    lastPomo.current = pomos
  }, [pomos, running?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Just the timer: tasks, manual entries, history and activity live on their own pages
  return (
    <>
      <PageHeader title={`Hi ${firstName}`} subtitle={today} />

      {running === undefined ? (
        <Card className="p-7 h-[420px] animate-pulse" />
      ) : running ? (
        <RunningTimer key={running.id} uid={user.uid} entry={running} task={runningTask} live={live} onFocus={() => setFocus(true)} />
      ) : (
        <IdleTimer uid={user.uid} onFocus={() => setFocus(true)} />
      )}

      {focus && (
        <FocusMode uid={user.uid} running={running} task={runningTask} live={live} pomos={pomos} onClose={() => setFocus(false)} />
      )}
    </>
  )
}

function PomodoroDots({ pomos }) {
  const inSet = pomos % 4
  return (
    <div className="flex items-center gap-1.5" aria-label={`${pomos} Pomodoros completed`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={`w-2 h-2 rounded-full transition-all duration-500 ${i < inSet ? 'bg-secondary scale-110' : 'bg-surface-container-high'}`} />
      ))}
      <span className="text-[11px] font-semibold text-on-surface-variant ml-1">{pomos} 🍅</span>
    </div>
  )
}

function IdleTimer({ uid, onFocus }) {
  const [project, setProject] = useState('')
  const [busy, setBusy] = useState(false)

  async function start(e, thenFocus) {
    e?.preventDefault()
    setBusy(true)
    try {
      await startTimer(uid, project)
      if (thenFocus) onFocus()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="p-6 sm:p-8 lg:p-10 shadow-md">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="flex justify-center">
          <Ring value={0} size={260} stroke={14} label="Timer idle">
            <div className="font-headline font-extrabold text-5xl text-on-surface-variant/60 tabular-nums">00:00:00</div>
          </Ring>
        </div>
        <form onSubmit={start} className="space-y-4 w-full max-w-xl mx-auto lg:mx-0">
          <label className="block"><span className={labelCls}>Project / task <span className="normal-case font-medium tracking-normal">(optional)</span></span>
            <input className={field} value={project} onChange={(e) => setProject(e.target.value)} placeholder="e.g. Grade 5 Science module" />
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <button className={`${btn.go} flex-1`} disabled={busy}><Icon name="play_arrow" fill className="text-[20px]" />Start timer</button>
            <button type="button" className={btn.ghost} disabled={busy} onClick={(e) => start(e, true)}>
              <Icon name="center_focus_strong" className="text-[18px]" />Start in focus mode
            </button>
          </div>
        </form>
      </div>
    </Card>
  )
}

function RunningTimer({ uid, entry, task, live, onFocus }) {
  const [project, setProject] = useState(entry.project)
  const [notes, setNotes] = useState(entry.notes)
  const [error, setError] = useState('')
  const [savedAt, setSavedAt] = useState('')
  const saved = savedAt === `${project}\n${notes}`
  const elapsed = clock(live)
  const pomos = Math.floor(live / POMO_MS)

  useEffect(() => {
    document.title = `${elapsed} · Time-Plan`
    return () => { document.title = 'Time-Plan · Vicharanashala Lab for Education Design' }
  }, [elapsed])

  // Save the draft as they type, so closing the page before stopping loses nothing
  useEffect(() => {
    if (project === entry.project && notes === entry.notes) return
    const t = setTimeout(() => saveDraft(uid, entry.id, { project: project.trim(), notes })
      .then(() => setSavedAt(`${project}\n${notes}`)), 800)
    return () => clearTimeout(t)
  }, [uid, entry.id, entry.project, entry.notes, project, notes])

  async function stop(e) {
    e.preventDefault()
    if (!notes.trim()) return setError('Add a note on what you worked on before stopping the timer.')
    await stopTimer(uid, entry.id, { project, notes })
  }

  async function discard() {
    if (confirm('Discard this timer without logging it?')) await deleteEntry(uid, entry.id)
  }

  return (
    <Card className="p-6 sm:p-8 lg:p-10 shadow-md relative overflow-hidden">
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-secondary-fixed opacity-40 blur-2xl pointer-events-none animate-breathe" />
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center relative z-10">
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold tracking-wide mb-5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary" />
            </span>
            Since {formatTime(entry.startedAt)}
          </div>
          <Ring value={(live % POMO_MS) / POMO_MS} size={260} stroke={14} glow label={`Elapsed ${elapsed}`}>
            <div className="font-headline font-extrabold text-5xl text-secondary tabular-nums tracking-tight" aria-live="off">{elapsed}</div>
          </Ring>
          {task && <p className="text-sm text-on-surface font-semibold mt-4 text-center">{task.title}</p>}
          <div className="mt-4 flex items-center gap-4">
            <PomodoroDots pomos={pomos} />
            <button className={btn.link} onClick={onFocus}><Icon name="fullscreen" className="text-sm" />Focus mode</button>
          </div>
        </div>

        <form onSubmit={stop} className="space-y-4 w-full max-w-xl mx-auto lg:mx-0">
          {error && <p className="text-xs font-medium text-tertiary bg-tertiary/10 px-3 py-2 rounded-lg">{error}</p>}
          <label className="block"><span className={labelCls}>Project / task</span>
            <input className={field} value={project} onChange={(e) => setProject(e.target.value)} placeholder="e.g. Grade 5 Science module" />
          </label>
          <label className="block"><span className={labelCls}>Notes</span>
            <span className="relative block">
              <textarea rows={4} className={`${field} resize-none leading-relaxed`} value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="What are you working on?" />
              <span className={`absolute bottom-2.5 right-3 text-[11px] font-medium transition-opacity ${saved ? 'text-secondary opacity-100' : 'opacity-0'}`}>● Saved</span>
            </span>
          </label>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button className={`${btn.stop} w-full sm:w-auto`}><Icon name="stop" fill className="text-[18px]" />Stop &amp; save</button>
            <button type="button" className="text-xs font-semibold text-tertiary transition-colors py-1.5 px-3 rounded hover:bg-tertiary/10" onClick={discard}>Discard</button>
          </div>
        </form>
      </div>
    </Card>
  )
}

// Full-screen, distraction-free view of the running session
function FocusMode({ uid, running, task, live, pomos, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const inCycle = live % POMO_MS
  const label = running ? (task?.title || running.project || 'Focus session') : 'No timer running'

  return (
    <div className="fixed inset-0 z-[70] bg-[#0b1020] text-white flex flex-col items-center justify-center p-6 animate-[fade-up_.4s_both]" role="dialog" aria-modal="true" aria-label="Focus mode">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#1f9d61] opacity-20 blur-3xl animate-breathe" />
      </div>
      <button onClick={onClose} className="absolute top-5 right-5 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/10">
        <Icon name="close_fullscreen" className="text-[18px]" />Exit <kbd className="text-[10px] opacity-60 ml-1">Esc</kbd>
      </button>
      <p className="text-xs uppercase tracking-[0.25em] text-white/50 mb-6 relative">Focus mode</p>
      <div className="relative">
        <Ring value={running ? inCycle / POMO_MS : 0} size={Math.min(360, window.innerWidth - 60)} stroke={14} glow={!!running} tone="secondary" label="Pomodoro progress">
          <div>
            <div className="font-headline font-extrabold text-5xl sm:text-6xl tabular-nums tracking-tight text-[#5fdc9a]">
              {running ? clock(POMO_MS - inCycle).slice(3) : '25:00'}
            </div>
            <div className="text-xs text-white/60 mt-2">left in this Pomodoro</div>
            <div className="text-sm text-white/80 mt-3 font-medium tabular-nums">{clock(live)} total</div>
          </div>
        </Ring>
      </div>
      <p className="mt-8 text-lg font-headline font-semibold text-center relative max-w-md">{label}</p>
      <div className="mt-4 flex items-center gap-2 relative">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`w-3 h-3 rounded-full transition-all duration-500 ${i < pomos % 4 ? 'bg-[#5fdc9a] shadow-[0_0_12px_#5fdc9a]' : 'bg-white/15'}`} />
        ))}
        <span className="text-sm text-white/60 ml-2">{pomos} completed</span>
      </div>
      {!running && (
        <button className="mt-8 relative inline-flex items-center gap-2 bg-[#1f9d61] text-white font-semibold px-6 py-3 rounded-xl hover:opacity-90 active:scale-95 transition"
          onClick={() => startTimer(uid, '')}>
          <Icon name="play_arrow" fill />Start a session
        </button>
      )}
      {running && <p className="mt-8 text-xs text-white/40 relative">Exit focus mode to add notes and stop the timer.</p>}
    </div>
  )
}
