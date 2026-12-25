// Eclipse design-system primitives. Small, accessible, no external UI library.
import { useRef, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import { motion } from 'motion/react'
import type { ItemType } from '../domain/types'
import { Radial } from '../viz/svg'
import { D, EASE } from '../app/motion'

import { cx } from '../lib/cx'
export { cx }

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'line' | 'quiet' }
export function Button({ variant = 'line', className, ...p }: BtnProps) {
  const v = {
    solid: 'bg-accent text-canvas hover:bg-ink',
    line: 'border border-edge text-ink hover:border-accent hover:text-accent',
    quiet: 'text-muted hover:text-ink',
  }[variant]
  return <button type="button" className={cx('inline-flex min-h-10 items-center justify-center gap-2 rounded-sm px-4 text-sm font-medium transition-colors duration-[120ms] disabled:cursor-not-allowed disabled:opacity-50', v, className)} {...p} />
}

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="rounded-sm border border-edge px-1.5 py-0.5 font-mono text-[11px] text-muted">{children}</kbd>
)

const TYPES: Record<ItemType, { label: string; glyph: string; cls: string }> = {
  fact: { label: 'Fact', glyph: 'F', cls: 'text-facts' },
  concept: { label: 'Concept', glyph: 'C', cls: 'text-concepts' },
  practice: { label: 'Practice', glyph: 'P', cls: 'text-practice' },
}
/** Category colour is always paired with a glyph and a text label. */
export function TypeTag({ type }: { type: ItemType }) {
  const t = TYPES[type]
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-xs font-medium', t.cls)}>
      <span aria-hidden className="grid h-4 w-4 place-items-center border border-current font-mono text-[10px]">{t.glyph}</span>{t.label}
    </span>
  )
}

export function Tag({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'academic' | 'accent' }) {
  const c = { muted: 'text-muted', academic: 'text-academic', accent: 'text-accent' }[tone]
  return <span className={cx('inline-block border border-line px-2 py-0.5 text-xs', c)}>{children}</span>
}

export function Meter({ value, label, tone = 'accent', testId, detail }: { value: number | null; label: string; tone?: 'accent' | 'academic'; testId?: string; detail?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span>{label}</span>
        <span data-testid={testId} className="font-mono text-ink">{value === null ? 'Unassessed' : `${Math.round(value)}%`}</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value ?? undefined} aria-valuetext={value === null ? 'Unassessed' : `${Math.round(value)} percent`} className="mt-2 h-[3px] bg-line">
        <motion.div className={cx('h-full', tone === 'academic' ? 'bg-academic' : 'bg-accent')} initial={false} animate={{ width: `${value ?? 0}%` }} transition={{ duration: D.progress, ease: EASE }} />
      </div>
      {detail && <p className="mt-1.5 text-xs text-muted">{detail}</p>}
    </div>
  )
}

export function Heading({ eyebrow, children, size = 'lg' }: { eyebrow?: string; children: ReactNode; size?: 'lg' | 'xl' }) {
  return (
    <header>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className={cx('display', size === 'xl' ? 'text-6xl md:text-8xl' : 'text-5xl md:text-6xl')}>{children}</h1>
    </header>
  )
}

type Kind = 'empty' | 'loading' | 'error' | 'offline'
export function StateBox({ kind, title, text, action }: { kind: Kind; title: string; text: string; action?: ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className="mx-auto mt-16 max-w-xl border-t border-line pt-8">
      <p className={cx('eyebrow', kind === 'error' && 'text-danger')}>{kind}</p>
      <h2 className="display mt-3 text-4xl">{title}</h2>
      <p className="mt-3 text-muted">{text}</p>
      {kind === 'loading' && (
        <div aria-hidden className="mt-8 space-y-3">{[80, 60, 70].map((w) => <div key={w} className="h-3 animate-pulse bg-surface" style={{ width: `${w}%` }} />)}</div>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

const ICONS: Record<string, string> = {
  overview: 'M2 2h5v5H2zM9 2h5v3H9zM9 7h5v7H9zM2 9h5v5H2z', explorer: 'M3 2v12M3 4h9M3 8h7M3 12h9',
  learn: 'M2 3.5C4 2.5 6 2.5 8 3.5c2-1 4-1 6 0V13c-2-1-4-1-6 0-2-1-4-1-6 0zM8 3.5V13', recall: 'M2 5h9v7H2zM5 3h9v7',
  practice: 'M3 13l1-3 7-7 2 2-7 7zM10 4l2 2', academic: 'M2.5 2.5h11v11h-11zM5 8l2 2 4-4',
  chronos: 'M8 2a6 6 0 100 12A6 6 0 008 2zM8 5v3l2 1.5', sidebar: 'M2 3h12v10H2zM6 3v10', inspector: 'M2 3h12v10H2zM10 3v10', search: 'M7 12a5 5 0 100-10 5 5 0 000 10zM11 11l3 3',
  menu: 'M2 4h12M2 8h12M2 12h12', close: 'M3 3l10 10M13 3L3 13', chevron: 'M6 3l5 5-5 5', focus: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4',
}
export function Icon({ name, className }: { name: keyof typeof ICONS | string; className?: string }) {
  return <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className={cx('shrink-0', className)}><path d={ICONS[name]} /></svg>
}

export function IconButton({ icon, label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string }) {
  return <button type="button" aria-label={label} title={label} className={cx('grid h-9 w-9 place-items-center rounded-sm text-muted transition-colors duration-[120ms] hover:text-ink aria-pressed:text-accent', className)} {...p}><Icon name={icon} /></button>
}

/** Segmented control: a labelled group of toggle buttons (aria-pressed). */
export function Segmented<T extends string>({ label, value, options, onChange, active = true }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; active?: boolean }) {
  return (
    <div role="group" aria-label={label} className="inline-flex border border-edge">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={active && v === value} onClick={() => onChange(v)}
          className={cx('min-h-8 px-2.5 text-xs transition-colors duration-[120ms]', active && v === value ? 'bg-accent text-canvas' : 'text-muted hover:text-ink')}>{l}</button>))}
    </div>
  )
}

/** Toggle chip, e.g. an FCP filter. */
export function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={pressed} onClick={onClick} className={cx('min-h-8 border px-2.5 text-xs transition-colors duration-[120ms]', pressed ? 'border-accent text-accent' : 'border-edge text-muted hover:text-ink')}>{children}</button>
}

/** Accessible tabs (arrow keys, Home, End). Panels are rendered by the caller. */
export function Tabs({ label, tabs, value, onChange }: { label: string; tabs: [string, string][]; value: string; onChange: (v: string) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1
    if (n < 0) return
    e.preventDefault(); onChange(tabs[n][0]); refs.current[n]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} className="flex gap-5 border-b border-line">
      {tabs.map(([id, l], i) => (
        <button key={id} ref={(el) => { refs.current[i] = el }} role="tab" id={`tab-${id}`} aria-selected={value === id} aria-controls={`panel-${id}`} tabIndex={value === id ? 0 : -1}
          onClick={() => onChange(id)} onKeyDown={(e) => onKey(e, i)}
          className={cx('-mb-px min-h-9 border-b-2 text-sm transition-colors duration-[120ms]', value === id ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink')}>{l}</button>))}
    </div>
  )
}

/** Status indicator: shape + text, never colour alone. */
export function StatusMark({ status }: { status: 'not_started' | 'learning' | 'studied' }) {
  const t = { not_started: 'Not started', learning: 'Learning', studied: 'Studied' }[status]
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-xs', status === 'studied' ? 'text-ink' : 'text-muted')}>
      <svg aria-hidden width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
        {status === 'learning' && <path d="M6 1.5a4.5 4.5 0 010 9z" fill="currentColor" />}{status === 'studied' && <circle cx="6" cy="6" r="2.6" fill="currentColor" />}</svg>{t}
    </span>
  )
}

/** Compact metric cell used by the Command Center and Academic summary. value null renders "Unassessed" with a dashed ring, never 0. */
export function Metric({ label, value, detail, tone = 'accent', testId, suffix = '%' }: { label: string; value: number | null; detail?: string; tone?: 'accent' | 'academic'; testId?: string; suffix?: string }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      {suffix === '%' && <span aria-hidden><Radial value={value} label={label} tone={tone} /></span>}
      <div className="min-w-0">
        <p className="eyebrow">{label}</p>
        <p data-testid={testId} className="mt-0.5 font-mono text-xl tabular-nums text-ink">{value === null ? <span className="text-base text-muted">Unassessed</span> : `${Math.round(value)}${suffix}`}</p>
        {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
      </div>
    </div>
  )
}
