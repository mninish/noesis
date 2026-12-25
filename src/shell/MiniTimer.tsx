import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useApp } from '../app/store'
import { primaryClock } from '../app/chronosState'
import { ClockControls, Time } from '../features/chronos/common'
import { Button, Icon, cx } from '../design-system/ui'
import { D, EASE } from '../app/motion'
import { ACT_LABEL } from '../viz/palette'
import type { Activity } from '../domain/types'

const CATEGORY = (c: string) => (c in ACT_LABEL ? ACT_LABEL[c as Activity] : c)

/** Persistent timer in the global toolbar. Stays visible across workspaces. */
export function MiniTimer() {
  const { state, chronos, goChronos } = useApp()
  const p = primaryClock(state.chronos)
  const open = state.chronos.miniOpen
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) chronos({ t: 'miniOpen', on: false }) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open, chronos])
  const done = state.chronos.lastCompleted
  return (
    <div ref={box} className="relative" onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); chronos({ t: 'miniOpen', on: false }) } }}>
      <button type="button" aria-expanded={open} aria-controls={open ? 'mini-panel' : undefined} data-mini-timer onClick={() => chronos({ t: 'miniOpen' })}
        aria-label={p ? undefined : 'Timer. Open timer panel'}
        className={cx('flex min-h-9 items-center gap-2 border px-2.5 text-xs transition-colors duration-[120ms]', p ? (p.status === 'paused' ? 'border-edge text-muted' : 'border-accent text-ink') : 'border-edge text-muted hover:text-ink')}>
        <Icon name="chronos" />
        {p ? <><span className={cx('h-1.5 w-1.5 rounded-full', p.status === 'running' ? 'animate-pulse bg-accent' : 'bg-muted')} aria-hidden />
          <Time clock={p.clock} durationMs={p.durationMs} className="font-mono tabular-nums" /><span className="hidden max-w-[7rem] truncate text-muted md:inline">{p.label}</span><span className="sr-only">, {p.status}, timer panel {open ? 'expanded' : 'collapsed'}</span></> : <span className="hidden md:inline">Timer</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id="mini-panel" role="region" aria-label="Timer panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: D.drop, ease: EASE }}
            className="absolute right-0 top-full z-40 mt-1 w-72 border border-edge bg-surface p-3 text-[13px] shadow-none">
            {p ? (<>
              <p className="eyebrow">{p.kind === 'session' ? 'Focus session' : p.kind === 'timer' ? 'Timer' : 'Stopwatch'} &middot; {CATEGORY(p.category)}</p>
              <p className="mt-1 truncate font-display text-xl">{p.label}</p>
              <p className="mt-1"><Time clock={p.clock} durationMs={p.durationMs} className="font-mono text-3xl tabular-nums" /> <span className="text-xs text-muted">{p.status === 'awaiting-break' ? 'break ready' : p.durationMs === null ? 'elapsed' : 'remaining'}{p.status === 'paused' ? ' (paused)' : ''}</span></p>
              <div className="mt-3"><ClockControls p={p} compact /></div>
              <Button variant="quiet" className="mt-2 min-h-8 px-0 text-xs" onClick={() => { chronos({ t: 'miniOpen', on: false }); goChronos(p.kind === 'session' ? 'focus' : p.kind === 'timer' ? 'timer' : 'stopwatch') }}>Expand in Chronos</Button>
            </>) : (<>
              <p className="eyebrow">No clock running</p>
              <p className="mt-1 text-muted">{done ? `Last: ${done.label}.` : 'Start a timer, a stopwatch or a focus session.'}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button className="min-h-8 px-2.5 text-xs" onClick={() => { chronos({ t: 'timerAdd', label: 'Quick 25', durationMs: 25 * 60000, category: 'study' }); chronos({ t: 'miniOpen', on: false }); goChronos('timer') }}>Quick 25 min</Button>
                <Button className="min-h-8 px-2.5 text-xs" onClick={() => { chronos({ t: 'miniOpen', on: false }); goChronos('focus') }}>Focus session</Button>
                <Button className="min-h-8 px-2.5 text-xs" onClick={() => { chronos({ t: 'miniOpen', on: false }); goChronos('overview') }}>Open Chronos</Button>
              </div></>)}
          </motion.div>)}
      </AnimatePresence>
    </div>
  )
}

/** Optional floating in-app timer (preference). Hidden on the Chronos workspace, where the full controls are already on screen. */
export function FloatingTimer() {
  const { state, goChronos } = useApp()
  const p = primaryClock(state.chronos)
  if (!state.chronos.prefs.floating || !p || state.view === 'chronos') return null
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: D.panel, ease: EASE }} role="region" aria-label="Floating timer" className="fixed bottom-4 left-4 z-30 w-60 border border-edge bg-surface p-3 text-[13px]">
      <p className="truncate text-muted">{p.label}</p>
      <p><Time clock={p.clock} durationMs={p.durationMs} className="font-mono text-2xl tabular-nums" /></p>
      <div className="mt-2 flex items-center gap-2"><ClockControls p={p} compact /><Button variant="quiet" className="min-h-8 px-2 text-xs" onClick={() => goChronos(p.kind === 'session' ? 'focus' : p.kind === 'timer' ? 'timer' : 'stopwatch')}>Expand</Button></div>
    </motion.div>
  )
}
