import { duration, formatDay } from '../format'
import { heatmap, level } from '../stats'

const LEVEL_BG = [
  'bg-surface-container-high',
  'bg-secondary/25',
  'bg-secondary/50',
  'bg-secondary/75',
  'bg-secondary',
]

export function Heatmap({ entries, weeks = 12, animate = true }) {
  const cols = heatmap(entries, weeks)
  return (
    <div>
      <div className="flex gap-[3px] sm:gap-1 overflow-x-auto pb-1" role="img" aria-label={`Activity over the last ${weeks} weeks`}>
        <div className="flex flex-col gap-[3px] sm:gap-1 pr-1 text-[9px] text-on-surface-variant justify-between py-0.5">
          <span>Mon</span><span>Thu</span><span>Sun</span>
        </div>
        {cols.map((col, w) => (
          <div key={w} className="flex flex-col gap-[3px] sm:gap-1">
            {col.map((d) => (
              <div key={d.key}
                title={d.future ? '' : `${formatDay(d.date)} · ${d.ms ? duration(d.ms) : 'no time logged'}`}
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] transition-transform hover:scale-125 ${d.future ? 'opacity-0' : LEVEL_BG[level(d.ms)]}`}
                style={animate ? { animation: 'pop .3s both', animationDelay: `${w * 25}ms` } : undefined} />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-on-surface-variant">
        Less {LEVEL_BG.map((c) => <span key={c} className={`w-2.5 h-2.5 rounded-[3px] ${c}`} />)} More
      </div>
    </div>
  )
}
