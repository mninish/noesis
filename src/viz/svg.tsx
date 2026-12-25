// Lightweight SVG/CSS visualizations (no chart library). All include text alternatives.
import { useRef, type KeyboardEvent } from 'react'
import { cx } from '../lib/cx'
import { ACT, ACT_LABEL } from './palette'
import { hhmm, longDay, parseDay } from '../domain/time'
import type { SessionRecord } from '../domain/types'
import { fcpName, heatLevel } from '../domain/analytics'

/** Ring progress. value null = unassessed: dashed empty ring and a dash, never 0%. */
export function Radial({ value, size = 44, label, tone = 'accent' }: { value: number | null; size?: number; label: string; tone?: 'accent' | 'academic' }) {
  const r = 18, c = 2 * Math.PI * r
  const v = value === null ? null : Math.min(100, Math.max(0, value))   // clamp so ring, number and text alternative agree
  return (
    <svg role="img" aria-label={v === null ? `${label}: unassessed` : `${label}: ${Math.round(v)} percent`} width={size} height={size} viewBox="0 0 44 44" className="shrink-0">
      <circle cx="22" cy="22" r={r} fill="none" stroke="#39352e" strokeWidth="4" strokeDasharray={v === null ? '3 4' : undefined} />
      {v !== null && <circle cx="22" cy="22" r={r} fill="none" stroke={tone === 'academic' ? '#d6a66d' : '#c5af89'} strokeWidth="4" strokeLinecap="butt" transform="rotate(-90 22 22)"
        strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.22,1,0.36,1)' }} />}
      <text x="22" y="26" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="#f0ebe2">{v === null ? '--' : Math.round(v)}</text>
    </svg>
  )
}

export function Sparkline({ values, label, width = 96, height = 28, color = '#c5af89' }: { values: number[]; label: string; width?: number; height?: number; color?: string }) {
  if (values.length < 2 || values.every((v) => v === 0)) return <span role="img" aria-label={`${label}: no data`} className="text-xs text-muted">no data</span>
  const max = Math.max(...values), step = width / (values.length - 1)
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(height - 2 - (v / max) * (height - 4)).toFixed(1)}`).join(' ')
  return (
    <svg role="img" aria-label={`${label}: ${values.length} points, minimum ${Math.round(Math.min(...values))}, maximum ${Math.round(max)}, latest ${Math.round(values[values.length - 1])}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" /><circle cx={width} cy={height - 2 - (values[values.length - 1] / max) * (height - 4)} r="2" fill={color} />
    </svg>
  )
}

/** Horizontal progress chart. Bars are decorative; the numbers are real text. */
export function HBars({ rows, unit = 'min', color = '#c5af89', empty = 'No data in this range.' }: { rows: { label: string; value: number; extra?: string; color?: string }[]; unit?: string; color?: string; empty?: string }) {
  if (!rows.length || rows.every((r) => r.value === 0)) return <p className="text-muted">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between gap-3"><span className="truncate">{r.label}</span><span className="font-mono tabular-nums text-muted">{Math.round(r.value)} {unit}{r.extra ? ` ${r.extra}` : ''}</span></div>
          <div aria-hidden className="mt-1 h-[5px] bg-line"><div className="h-full" style={{ width: `${(r.value / max) * 100}%`, background: r.color ?? color, transition: 'width 400ms cubic-bezier(0.22,1,0.36,1)' }} /></div>
        </li>))}
    </ul>
  )
}

/** SVG donut with legend. total 0 shows an empty ring. */
export function Donut({ parts, centre, unit = 'min', size = 120 }: { parts: { label: string; value: number; color: string }[]; centre?: string; unit?: string; size?: number }) {
  const total = parts.reduce((s, p) => s + p.value, 0), r = 42, c = 2 * Math.PI * r
  let off = 0
  return (
    <div className="flex flex-wrap items-center gap-4">
      <svg role="img" aria-label={total ? `Distribution: ${parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)} percent`).join(', ')}` : 'Distribution: no data'} width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#39352e" strokeWidth="12" strokeDasharray={total ? undefined : '3 5'} />
        {total > 0 && parts.filter((p) => p.value > 0).map((p) => { const len = (p.value / total) * c, el = (
          <circle key={p.label} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="12" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} transform="rotate(-90 50 50)"><title>{`${p.label}: ${Math.round(p.value)} ${unit}`}</title></circle>); off += len; return el })}
        <text x="50" y="54" textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" fill="#f0ebe2">{centre ?? (total ? Math.round(total) : '--')}</text>
      </svg>
      <ul className="space-y-1">{parts.map((p) => <li key={p.label} className="flex items-center gap-2"><span aria-hidden className="h-2.5 w-2.5" style={{ background: p.color }} />{p.label}<span className="font-mono text-muted">{Math.round(p.value)} {unit}{total ? ` (${Math.round((p.value / total) * 100)}%)` : ''}</span></li>)}</ul>
    </div>
  )
}

/** Circular countdown / elapsed ring. progress 0..1. */
export function CountdownRing({ progress, size = 160, status, children }: { progress: number; size?: number; status: 'idle' | 'running' | 'paused' | 'done'; children: React.ReactNode }) {
  const r = 70, c = 2 * Math.PI * r
  const stroke = status === 'done' ? '#8fbaa6' : status === 'paused' ? '#a9a093' : '#c5af89'
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg aria-hidden width={size} height={size} viewBox="0 0 160 160" className="absolute inset-0">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#39352e" strokeWidth="6" />
        <circle cx="80" cy="80" r={r} fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" transform="rotate(-90 80 80)" strokeDasharray={c} strokeDashoffset={c * progress} style={{ transition: 'stroke-dashoffset 260ms linear, stroke 300ms' }} />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}

/** One day's sessions on a time axis (06:00 to 24:00). A list below carries the same information as text. */
export function DayTimeline({ day, sessions }: { day: string; sessions: SessionRecord[] }) {
  const base = parseDay(day).getTime() + 6 * 3600000, span = 18 * 3600000
  const list = sessions.filter((s) => s.start >= base - 6 * 3600000).sort((a, b) => a.start - b.start)
  return (
    <div>
      <p className="eyebrow">{longDay(day)} &middot; session timeline</p>
      {list.length === 0 ? <p className="mt-2 text-muted">No sessions on this day.</p> : (<>
        <div aria-hidden className="relative mt-2 h-6 border border-line">
          {list.map((s) => <div key={s.id} className="absolute top-0 h-full opacity-90" style={{ left: `${Math.max(0, ((s.start - base) / span) * 100)}%`, width: `${Math.max(0.8, ((s.end - s.start) / span) * 100)}%`, background: ACT[s.activity] }} />)}
        </div>
        <div aria-hidden className="mt-0.5 flex justify-between font-mono text-[10px] text-muted"><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
        <ul className="mt-2 divide-y divide-line">
          {list.map((s) => <li key={s.id} className="flex flex-wrap items-center gap-x-3 py-1.5"><span aria-hidden className="h-2.5 w-2.5" style={{ background: ACT[s.activity] }} /><span className="font-mono">{hhmm(s.start)}-{hhmm(s.end)}</span><span>{ACT_LABEL[s.activity]}</span><span className="text-muted">{s.fcp ? fcpName[s.fcp] : s.type}</span><span className="ml-auto font-mono text-muted">{Math.round(s.activeMs / 60000)} min</span></li>)}
        </ul></>)}
    </div>
  )
}

export interface HeatDay { day: string; minutes: number; sessions: number; rest: boolean }
/** Calendar heatmap: columns are weeks (Monday first). One tab stop; arrow keys move between days (Up/Down = day, Left/Right = week). */
export function Heatmap({ days, selected, onSelect, weeks }: { days: HeatDay[]; selected: string | null; onSelect: (d: string) => void; weeks: number }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const byDay = new Map(days.map((d) => [d.day, d]))
  const idx = days.map((d) => d.day)
  const tab = selected && byDay.has(selected) ? selected : idx[idx.length - 1]
  const move = (e: KeyboardEvent, d: string) => {
    const i = idx.indexOf(d), n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowRight' ? i + 7 : e.key === 'ArrowLeft' ? i - 7 : e.key === 'Home' ? 0 : e.key === 'End' ? idx.length - 1 : -1
    if (n < 0) return
    e.preventDefault(); const t = idx[Math.min(idx.length - 1, Math.max(0, n))]; refs.current[t]?.focus(); onSelect(t)
  }
  const shade = ['bg-line/40', 'bg-accent/30', 'bg-accent/55', 'bg-accent/80', 'bg-accent']
  return (
    <div>
      <div role="group" aria-label={`Study activity calendar, ${weeks} weeks. Arrow keys move between days.`} className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
        {days.map((d) => (
          <button key={d.day} ref={(el) => { refs.current[d.day] = el }} type="button" tabIndex={d.day === tab ? 0 : -1} aria-pressed={selected === d.day} onClick={() => onSelect(d.day)} onKeyDown={(e) => move(e, d.day)}
            aria-label={`${longDay(d.day)}: ${Math.round(d.minutes)} minutes studied, ${d.sessions} sessions${d.rest ? ', planned rest day' : ''}`} title={`${longDay(d.day)}: ${Math.round(d.minutes)} min${d.rest ? ' (planned rest)' : ''}`}
            className={cx('h-[14px] w-[14px] sm:h-4 sm:w-4', shade[heatLevel(d.minutes)], d.rest && 'border border-dashed border-muted', selected === d.day && 'outline outline-2 outline-offset-1 outline-ink')} />))}
      </div>
      <p aria-hidden className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">Less {shade.map((c) => <span key={c} className={cx('h-3 w-3', c)} />)} More <span className="ml-3 h-3 w-3 border border-dashed border-muted" /> planned rest day</p>
    </div>
  )
}
