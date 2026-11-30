import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { addManualEntry, updateEntry } from '../entries'
import { toLocalInput } from '../format'
import { useToast } from './toast'
import { Icon, btn, field, labelCls } from './ui'

/**
 * Pop-up for logging time by hand (no `entry`) or editing a logged entry (`entry`).
 * Rendered into <body> so the page's fade-in animation can't trap position: fixed.
 */
export default function EntryDialog({ uid, entry, onClose }) {
  const toast = useToast()
  const editing = !!entry
  const [start, setStart] = useState(() => toLocalInput(entry ? entry.startedAt : new Date(Date.now() - 3600000)))
  const [end, setEnd] = useState(() => toLocalInput(entry ? entry.endedAt : new Date()))
  const [project, setProject] = useState(entry?.project ?? '')
  const [notes, setNotes] = useState(entry?.notes ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const first = useRef(null)

  useEffect(() => {
    first.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  async function submit(e) {
    e.preventDefault()
    setError('')
    const s = new Date(start)
    const en = new Date(end)
    if (!(en > s)) return setError('End must be after start.')
    if (en > new Date()) return setError("End can't be in the future.")
    if (!notes.trim()) return setError('Add what you worked on.')
    setBusy(true)
    try {
      if (editing) await updateEntry(uid, entry.id, { project, notes, start: s, end: en })
      else await addManualEntry(uid, { project, notes, start: s, end: en })
      toast({ message: editing ? 'Entry updated' : 'Time logged', icon: editing ? 'edit' : 'more_time' })
      onClose()
    } catch (err) {
      setError(`Couldn't save: ${err.code || err.message}`)
      setBusy(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="entry-dialog-title">
      <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={onClose} />
      <form onSubmit={submit} className="relative w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-xl p-6 space-y-4 animate-pop">
        <div className="flex items-center justify-between">
          <h2 id="entry-dialog-title" className="text-lg font-bold flex items-center gap-2">
            <Icon name={editing ? 'edit' : 'more_time'} className="text-primary" />{editing ? 'Edit entry' : 'Log time manually'}
          </h2>
          <button type="button" className={btn.icon} onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        {error && <p className="text-xs font-medium text-tertiary bg-tertiary/10 px-3 py-2 rounded-lg" role="alert">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-3">
          <label><span className={labelCls}>Start</span>
            <input ref={first} type="datetime-local" className={field} value={start} onChange={(e) => setStart(e.target.value)} required />
          </label>
          <label><span className={labelCls}>End</span>
            <input type="datetime-local" className={field} value={end} onChange={(e) => setEnd(e.target.value)} required />
          </label>
        </div>
        <label className="block"><span className={labelCls}>Project</span>
          <input className={field} value={project} onChange={(e) => setProject(e.target.value)} placeholder="e.g. Grade 5 Science module" />
        </label>
        <label className="block"><span className={labelCls}>What did you work on?</span>
          <textarea rows={4} className={`${field} resize-none`} value={notes} onChange={(e) => setNotes(e.target.value)} required />
        </label>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className={btn.soft} onClick={onClose}>Cancel</button>
          <button className={btn.primary} disabled={busy}>
            {busy ? <Icon name="progress_activity" className="animate-spin text-[18px]" /> : <Icon name={editing ? 'check' : 'add'} className="text-[18px]" />}
            {editing ? 'Save changes' : 'Add entry'}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
