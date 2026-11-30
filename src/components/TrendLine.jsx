// Small line chart of hours per day. `days` = [{ key, date, ms, future? }].
// Future days (later in the current week/month) are left off the line.

export default function TrendLine({ days, height = 64, className = '', labels = false }) {
  const W = 300
  const H = height
  const pad = 6
  const shown = days.filter((d) => !d.future)
  const max = Math.max(...days.map((d) => d.ms), 3600000) // at least a 1h scale so tiny days don't look huge
  const x = (i) => pad + (days.length === 1 ? (W - 2 * pad) / 2 : (i * (W - 2 * pad)) / (days.length - 1))
  const y = (ms) => H - pad - (ms / max) * (H - 2 * pad)
  const pts = shown.map((d, i) => [x(i), y(d.ms)])
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ')
  const area = pts.length ? `${line} L${pts[pts.length - 1][0].toFixed(1)},${H - pad} L${pts[0][0].toFixed(1)},${H - pad} Z` : ''
  const fmt = (ms) => `${Math.floor(ms / 3600000)}h ${String(Math.round((ms % 3600000) / 60000)).padStart(2, '0')}m`

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full block overflow-visible" style={{ height: H }} role="img"
        aria-label={`Hours per day: ${shown.map((d) => `${d.date.toLocaleDateString([], { weekday: 'short', day: 'numeric' })} ${fmt(d.ms)}`).join(', ')}`}>
        <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="var(--c-outline-variant)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {pts.length > 1 && <path d={area} fill="var(--c-primary)" opacity="0.12" />}
        {pts.length > 1 && <path d={line} fill="none" stroke="var(--c-primary)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        {shown.map((d, i) => (
          <circle key={d.key} cx={pts[i][0]} cy={pts[i][1]} r={i === shown.length - 1 ? 3 : 2} fill="var(--c-primary)" vectorEffect="non-scaling-stroke">
            <title>{`${d.date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}: ${fmt(d.ms)}`}</title>
          </circle>
        ))}
      </svg>
      {labels && (
        <div className="flex justify-between text-[10px] text-on-surface-variant mt-1">
          <span>{days[0]?.date.toLocaleDateString([], { day: 'numeric', month: 'short' })}</span>
          <span>max {fmt(Math.max(...days.map((d) => d.ms), 0))}</span>
          <span>{days[days.length - 1]?.date.toLocaleDateString([], { day: 'numeric', month: 'short' })}</span>
        </div>
      )}
    </div>
  )
}
