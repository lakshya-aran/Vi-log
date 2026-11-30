import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { watchEntries } from '../entries'
import { watchTasks } from '../tasks'
import { dayKey, duration, entryMs, formatDay, startOfDay, startOfWeek } from '../format'
import { Heatmap } from '../components/Momentum'
import TrendLine from '../components/TrendLine'
import { trendOf } from '../stats'
import { ORG } from '../App'
import { Card, CountUp, EmptyState, Icon, PageHeader, btn } from '../components/ui'

// Distinguishable colors for the per-project bars
const PALETTE = ['var(--c-primary)', 'var(--c-secondary)', 'var(--c-amber)', 'var(--c-violet)', 'var(--c-tertiary)', '#0e9fb5', 'var(--c-outline)']

const TREND = {
  up: { icon: 'trending_up', text: 'Going up', cls: 'text-secondary' },
  down: { icon: 'trending_down', text: 'Dipping', cls: 'text-tertiary' },
  steady: { icon: 'trending_flat', text: 'Steady', cls: 'text-on-surface-variant' },
}

function periodOf(mode, anchor) {
  if (mode === 'week') {
    const start = startOfWeek(anchor)
    const end = new Date(start); end.setDate(end.getDate() + 7)
    return { start, end }
  }
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  return { start, end: new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1) }
}

export default function ReportsPage({ user }) {
  const [entries, setEntries] = useState(null)
  const [tasks, setTasks] = useState([])
  const [mode, setMode] = useState('week')
  const [anchor, setAnchor] = useState(() => new Date())
  const [grown, setGrown] = useState(false)

  useEffect(() => watchEntries(user.uid, setEntries, 2000), [user.uid])
  useEffect(() => watchTasks(user.uid, setTasks), [user.uid])

  const { start, end } = periodOf(mode, anchor)
  const today = startOfDay()
  const isCurrent = today >= start && today < end
  const startMs = start.getTime()
  const endMs = end.getTime()
  const todayMs = today.getTime()

  // Project bars grow in from zero whenever the period changes
  const loaded = entries !== null
  useEffect(() => {
    const t = requestAnimationFrame(() => setGrown(true))
    return () => { cancelAnimationFrame(t); setGrown(false) }
  }, [startMs, mode, loaded])

  function shift(n) {
    const d = new Date(start)
    if (mode === 'week') d.setDate(d.getDate() + 7 * n + 1) // +1 day keeps DST from slipping a week
    else d.setMonth(d.getMonth() + n)
    setAnchor(d)
  }

  const report = useMemo(() => {
    const start = new Date(startMs)
    const end = new Date(endMs)
    const inPeriod = (entries || []).filter((e) => e.startedAt >= start && e.startedAt < end)
    const days = []
    for (let d = new Date(start); d < end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      days.push({ key: dayKey(d), date: d, ms: 0, future: d.getTime() > todayMs })
    }
    const byDay = Object.fromEntries(days.map((d) => [d.key, d]))
    const byProject = {}
    for (const e of inPeriod) {
      const ms = entryMs(e)
      const day = byDay[dayKey(e.startedAt)]
      if (day) day.ms += ms
      const p = e.project || 'No project'
      byProject[p] = (byProject[p] || 0) + ms
    }
    const total = inPeriod.reduce((s, e) => s + entryMs(e), 0)
    const workedDays = days.filter((d) => d.ms > 0).length
    const projects = Object.entries(byProject).sort((a, b) => b[1] - a[1])
    const completed = tasks.filter((t) => t.done && t.doneAt && t.doneAt >= start && t.doneAt < end).length
    return { days, total, avg: workedDays ? total / workedDays : 0, projects, completed, workedDays, trend: trendOf(days) }
  }, [entries, tasks, startMs, endMs, todayMs])

  if (entries === null) {
    return <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-xl bg-surface-container-low animate-pulse" />)}</div>
  }

  const label = mode === 'week'
    ? `${formatDay(start)} – ${formatDay(new Date(end.getTime() - 1))}`
    : start.toLocaleDateString([], { month: 'long', year: 'numeric' })
  const trend = report.trend && TREND[report.trend.dir]
  const short = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'short' })
  const shortLabel = mode === 'week'
    ? `${short(start)} – ${short(new Date(end.getTime() - 1))}`
    : start.toLocaleDateString([], { month: 'short', year: 'numeric' })

  return (
    <>
      <PageHeader title="Reports">
        {/* Daily average, tasks completed, and the hours-per-day trend */}
        <div className="grid grid-cols-2 xl:grid-cols-[auto_auto_minmax(260px,1fr)] gap-3 w-full md:w-auto xl:min-w-[620px]">
          <Tile label="Daily average" icon="equalizer" cls="text-secondary"><CountUp value={report.avg} format={duration} /></Tile>
          <Tile label="Tasks completed" icon="task_alt" cls="text-violet"><CountUp value={report.completed} /></Tile>
          <div className="col-span-2 xl:col-span-1 bg-surface-container-lowest px-4 pt-3 pb-2 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Hours per day</span>
              {trend && <span className={`inline-flex items-center gap-1 text-xs font-semibold ${trend.cls}`}><Icon name={trend.icon} className="text-[18px]" />{trend.text}</span>}
            </div>
            <TrendLine days={report.days} height={56} className="mt-1.5" />
          </div>
        </div>
      </PageHeader>

      {/* Period switch, period arrows, Export PDF (stacked rows on phones) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="inline-flex self-start bg-surface-container-lowest rounded-xl p-1 shadow-sm" role="tablist" aria-label="Period">
          {['week', 'month'].map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setAnchor(new Date()) }}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${mode === m ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant hover:text-on-surface'}`}>
              {m === 'week' ? 'Week' : 'Month'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button className={btn.ghost} onClick={() => shift(-1)} aria-label="Previous period"><Icon name="chevron_left" className="text-[18px]" /></button>
          <span className="flex-1 sm:flex-none font-headline font-bold text-sm sm:text-base sm:min-w-[220px] text-center whitespace-nowrap">
            <span className="sm:hidden">{shortLabel}</span><span className="hidden sm:inline">{label}</span>
          </span>
          <button className={btn.ghost} onClick={() => shift(1)} disabled={isCurrent} aria-label="Next period"><Icon name="chevron_right" className="text-[18px]" /></button>
        </div>
        <button className={`${btn.ghost} sm:ml-auto whitespace-nowrap`} onClick={() => window.print()} disabled={!report.total}
          title="Opens the print window: choose “Save as PDF”">
          <Icon name="picture_as_pdf" className="text-[18px]" />Export PDF
        </button>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-bold mb-4">By project</h2>
        {report.projects.length === 0 ? <EmptyState icon="donut_large" title="No time logged" text="Nothing was logged in this period." /> : (
          <ul className="grid md:grid-cols-2 gap-x-10 gap-y-4">
            {report.projects.map(([p, ms], i) => (
              <li key={p} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex justify-between gap-2 text-sm mb-1.5">
                  <span className="font-semibold truncate inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />{p}
                  </span>
                  <span className="text-on-surface-variant tabular-nums whitespace-nowrap">{duration(ms)} · {Math.round((ms / report.total) * 100)}%</span>
                </div>
                <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-[width] duration-700 ease-out"
                    style={{ width: grown ? `${(ms / report.projects[0][1]) * 100}%` : '0%', background: PALETTE[i % PALETTE.length], transitionDelay: `${i * 60}ms` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {createPortal(<PrintReport user={user} label={label} report={report} entries={entries} trend={trend} />, document.body)}
    </>
  )
}

function Tile({ label, icon, cls, children }) {
  return (
    <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm min-w-[150px]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</span>
        <Icon name={icon} fill className={`text-[18px] ${cls}`} />
      </div>
      <p className="mt-2 text-2xl font-headline font-bold tabular-nums truncate">{children}</p>
    </div>
  )
}

// The report as it goes into the PDF. Hidden on screen; printing (Export PDF) shows only this.
function PrintReport({ user, label, report, entries, trend }) {
  const name = user.displayName || user.email
  const worked = report.days.filter((d) => d.ms > 0)
  return (
    <div className="print-report text-black bg-white">
      <header className="flex items-start justify-between border-b border-black/20 pb-3 mb-5">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-black/60">{ORG}</p>
          <h1 className="text-2xl font-bold mt-0.5">Time report · {label}</h1>
          <p className="text-sm mt-0.5">{name}{user.displayName && <span className="text-black/60"> · {user.email}</span>}</p>
        </div>
        <p className="text-[11px] text-black/60 text-right">Generated {startOfDay().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}<br />Time-Plan</p>
      </header>

      <section className="grid grid-cols-4 gap-3 mb-6">
        {[['Total time', duration(report.total)], ['Days worked', report.workedDays], ['Daily average', duration(report.avg)], ['Tasks completed', report.completed]].map(([l, v]) => (
          <div key={l} className="border border-black/15 rounded-lg p-3">
            <p className="text-[10px] uppercase tracking-wider text-black/60">{l}</p>
            <p className="text-lg font-bold mt-1">{v}</p>
          </div>
        ))}
      </section>

      <section className="mb-6 break-inside-avoid">
        <h2 className="text-sm font-bold mb-2">Hours per day{trend && <span className="font-normal text-black/60"> · {trend.text.toLowerCase()}</span>}</h2>
        <TrendLine days={report.days} height={120} labels />
      </section>

      <section className="grid grid-cols-2 gap-8 mb-6">
        <div className="break-inside-avoid">
          <h2 className="text-sm font-bold mb-2">By project</h2>
          <table className="w-full text-xs">
            <thead><tr className="border-b border-black/20 text-left"><th className="py-1">Project</th><th className="py-1 text-right">Time</th><th className="py-1 text-right">Share</th></tr></thead>
            <tbody>
              {report.projects.map(([p, ms]) => (
                <tr key={p} className="border-b border-black/10"><td className="py-1">{p}</td><td className="py-1 text-right">{duration(ms)}</td><td className="py-1 text-right">{Math.round((ms / report.total) * 100)}%</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="break-inside-avoid">
          <h2 className="text-sm font-bold mb-2">Day by day</h2>
          <table className="w-full text-xs">
            <thead><tr className="border-b border-black/20 text-left"><th className="py-1">Day</th><th className="py-1 text-right">Time</th></tr></thead>
            <tbody>
              {worked.map((d) => (
                <tr key={d.key} className="border-b border-black/10"><td className="py-1">{formatDay(d.date)}</td><td className="py-1 text-right">{duration(d.ms)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="break-inside-avoid">
        <h2 className="text-sm font-bold mb-2">Activity · last 26 weeks</h2>
        <Heatmap entries={entries} weeks={26} animate={false} />
      </section>
    </div>
  )
}
