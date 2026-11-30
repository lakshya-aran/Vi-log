import { useCallback, useEffect, useMemo, useState } from 'react'
import { watchEntries } from '../entries'
import { dayKey, duration, entryMs, formatDay, formatTime, groupByDay, startOfWeek } from '../format'
import EntryDialog from '../components/EntryDialog'
import { WEEK, downloadCsv, shiftWeek as shift } from '../weeks'
import { useActions } from '../hooks'
import { Card, Chip, CountUp, EmptyState, Icon, PageHeader, StatTile, btn } from '../components/ui'

const shortDay = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'short' })

export default function TimesheetPage({ user }) {
  const actions = useActions(user.uid)
  const [entries, setEntries] = useState(null)
  const [weekStart, setWeekStart] = useState(() => startOfWeek())
  const [dialog, setDialog] = useState(null) // null | { entry?: entry }
  const closeDialog = useCallback(() => setDialog(null), [])

  useEffect(() => watchEntries(user.uid, setEntries), [user.uid])

  const weekEnd = new Date(weekStart.getTime() + WEEK)
  const inWeek = useMemo(
    () => (entries || []).filter((e) => e.startedAt >= weekStart && e.startedAt < weekEnd),
    [entries, weekStart], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const total = inWeek.reduce((s, e) => s + entryMs(e), 0)
  const isThisWeek = weekStart.getTime() === startOfWeek().getTime()
  const daysWorked = new Set(inWeek.map((e) => dayKey(e.startedAt))).size

  function exportCsv() {
    const rows = [['Date', 'Start', 'End', 'Hours', 'Project', 'Notes']]
    for (const e of [...inWeek].reverse()) {
      rows.push([dayKey(e.startedAt), formatTime(e.startedAt), formatTime(e.endedAt), (entryMs(e) / 3600000).toFixed(2), e.project, e.notes])
    }
    downloadCsv(`timesheet-${dayKey(weekStart)}.csv`, rows)
  }

  return (
    <>
      <PageHeader title="My timesheet">
        <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
          <StatTile label="Week total" icon="schedule"><CountUp value={total} format={duration} /></StatTile>
          <StatTile label="Days worked" icon="event_available" iconClass="text-secondary"><CountUp value={daysWorked} /> <span className="text-xs text-on-surface-variant font-medium">/ 7</span></StatTile>
        </div>
      </PageHeader>

      {/* Week switcher on the left; Log time manually and Export CSV on the right (stacked rows on phones) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="flex items-center gap-2">
          <button className={btn.ghost} onClick={() => setWeekStart(shift(weekStart, -1))} aria-label="Previous week"><Icon name="chevron_left" className="text-[18px]" /></button>
          <span className="flex-1 sm:flex-none font-headline font-bold text-sm sm:text-base sm:min-w-[220px] text-center whitespace-nowrap">
            <span className="sm:hidden">{shortDay(weekStart)} – {shortDay(new Date(weekEnd.getTime() - 1))}</span>
            <span className="hidden sm:inline">{formatDay(weekStart)} – {formatDay(new Date(weekEnd.getTime() - 1))}</span>
          </span>
          <button className={btn.ghost} onClick={() => setWeekStart(shift(weekStart, 1))} disabled={isThisWeek} aria-label="Next week"><Icon name="chevron_right" className="text-[18px]" /></button>
          {!isThisWeek && <button className={`${btn.link} hidden sm:inline-flex`} onClick={() => setWeekStart(startOfWeek())}>This week</button>}
        </div>
        <div className="flex gap-2 sm:ml-auto">
          <button className={`${btn.primary} flex-1 sm:flex-none whitespace-nowrap`} onClick={() => setDialog({})}><Icon name="more_time" className="text-[18px]" />Log time manually</button>
          <button className={`${btn.ghost} flex-1 sm:flex-none whitespace-nowrap`} onClick={exportCsv} disabled={!inWeek.length}><Icon name="download" className="text-[18px]" />Export CSV</button>
        </div>
      </div>

      {entries === null
        ? <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-lg bg-surface-container-low animate-pulse" />)}</div>
        : inWeek.length === 0
          ? <Card><EmptyState icon="event_busy" title="No time logged this week" text="Start the timer, or use Log time manually." /></Card>
          : <WeekTable entries={inWeek} total={total} onEdit={(entry) => setDialog({ entry })} onDelete={actions.removeEntry} />}

      {dialog && <EntryDialog uid={user.uid} entry={dialog.entry} onClose={closeDialog} />}
    </>
  )
}

// The week as a timesheet: a heading per day with its total, then one row per entry in time order.
// md and up: a table. Phones: the same rows as stacked cards.
function WeekTable({ entries, total, onEdit, onDelete }) {
  const days = groupByDay(entries).map((d) => ({ ...d, entries: [...d.entries].sort((a, b) => a.startedAt - b.startedAt) }))
  const actions = (e) => (
    <span className="inline-flex gap-1">
      <button className={btn.icon} onClick={() => onEdit(e)} aria-label="Edit entry" title="Edit"><Icon name="edit" className="text-[18px]" /></button>
      <button className={`${btn.icon} hover:!text-tertiary`} onClick={() => onDelete(e)} aria-label="Delete entry" title="Delete"><Icon name="delete" className="text-[18px]" /></button>
    </span>
  )

  return (
    <>
      {/* md and up */}
      <Card className="hidden md:block overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-on-surface-variant bg-surface-container-low">
              <th className="text-left font-bold px-5 py-3 w-28">Start</th>
              <th className="text-left font-bold px-3 py-3 w-28">End</th>
              <th className="text-right font-bold px-3 py-3 w-24">Duration</th>
              <th className="text-left font-bold px-5 py-3 w-56">Project</th>
              <th className="text-left font-bold px-3 py-3">What you worked on</th>
              <th className="px-3 py-3 w-24"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          {days.map((day) => (
            <tbody key={day.key} className="border-t border-outline-variant/30">
              <tr className="bg-surface-container-low/50">
                <th colSpan={2} scope="rowgroup" className="text-left px-5 py-2.5 font-bold">{day.label}</th>
                <td className="text-right px-3 py-2.5 font-headline font-bold tabular-nums">{duration(day.ms)}</td>
                <td colSpan={3} className="px-5 py-2.5 text-xs text-on-surface-variant">{day.entries.length} {day.entries.length === 1 ? 'entry' : 'entries'}</td>
              </tr>
              {day.entries.map((e) => (
                <tr key={e.id} className="group border-t border-outline-variant/15 hover:bg-surface-container-low/60 align-top">
                  <td className="px-5 py-3 tabular-nums whitespace-nowrap">{formatTime(e.startedAt)}</td>
                  <td className="px-3 py-3 tabular-nums whitespace-nowrap">{formatTime(e.endedAt)}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums whitespace-nowrap">{duration(entryMs(e))}</td>
                  <td className="px-5 py-3">{e.project ? <Chip tone="primary">{e.project}</Chip> : <span className="text-on-surface-variant">—</span>}</td>
                  <td className="px-3 py-3 text-on-surface-variant whitespace-pre-wrap break-words">{e.notes}</td>
                  <td className="px-3 py-2 text-right opacity-60 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">{actions(e)}</td>
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot>
            <tr className="border-t-2 border-outline-variant/40">
              <th colSpan={2} scope="row" className="text-left px-5 py-3 font-bold">Week total</th>
              <td className="text-right px-3 py-3 font-headline font-extrabold tabular-nums">{duration(total)}</td>
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </Card>

      {/* Phones */}
      <div className="md:hidden space-y-5">
        {days.map((day) => (
          <section key={day.key}>
            <div className="flex justify-between items-baseline px-1 pb-2">
              <h3 className="text-sm font-bold">{day.label}</h3>
              <span className="text-sm font-headline font-bold tabular-nums">{duration(day.ms)}</span>
            </div>
            <div className="space-y-2">
              {day.entries.map((e) => (
                <Card key={e.id} className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold tabular-nums">{formatTime(e.startedAt)} – {formatTime(e.endedAt)} <span className="text-on-surface-variant font-medium">· {duration(entryMs(e))}</span></p>
                      {e.project && <div className="mt-1"><Chip tone="primary">{e.project}</Chip></div>}
                      {e.notes && <p className="text-xs text-on-surface-variant mt-1.5 whitespace-pre-wrap break-words">{e.notes}</p>}
                    </div>
                    {actions(e)}
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
