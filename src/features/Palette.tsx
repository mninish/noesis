import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useApp, type Sim, type View } from '../app/store'
import type { Density } from '../domain/types'
import { CHRONOS_TABS, primaryClock } from '../app/chronosState'
import { ITEMS } from '../fixtures/sample'
import { D, EASE } from '../app/motion'
import { Kbd, cx } from '../design-system/ui'

interface Cmd { id: string; label: string; group: string; hint?: string; run: () => void }

export function useCommands(): Cmd[] {
  const { state, dispatch, go, goChronos, chronos } = useApp()
  const hasClock = primaryClock(state.chronos) !== null
  return useMemo(() => {
    const nav = (id: View, label: string, hint: string): Cmd => ({ id: `nav-${id}`, label: `Go to ${label}`, group: 'Navigate', hint, run: () => go(id) })
    const sim = (s: Sim, label: string): Cmd => ({ id: `sim-${s}`, label, group: 'Preview states', run: () => dispatch({ t: 'sim', sim: s }) })
    return [
      nav('overview', 'Command Center', 'g o'), nav('explorer', 'Curriculum Explorer', 'g c'), nav('learn', 'Deep Learning', 'g d'),
      nav('recall', 'Active Recall', 'g r'), nav('practice', 'Practice', 'g p'), nav('academic', 'Academic Management', 'g a'), nav('chronos', 'Chronos', 'g t'),
      ...CHRONOS_TABS.filter(([t]) => t !== 'overview').map(([t, l]): Cmd => ({ id: `chronos-${t}`, label: `Chronos: ${l}`, group: 'Chronos', run: () => goChronos(t) })),
      { id: 'c-focus', label: 'Start a focus session', group: 'Chronos', run: () => goChronos('focus') },
      { id: 'c-25', label: 'Add a 25 minute timer', group: 'Chronos', run: () => { chronos({ t: 'timerAdd', label: 'Quick 25', durationMs: 25 * 60000, category: 'study' }); goChronos('timer') } },
      { id: 'c-sw', label: 'Start the stopwatch', group: 'Chronos', run: () => { chronos({ t: 'sw', op: 'start', now: Date.now() }); goChronos('stopwatch') } },
      ...(hasClock ? [{ id: 'c-toggle', label: 'Pause or resume the active clock', group: 'Chronos', run: () => { const p = primaryClock(state.chronos)!; const op = p.status === 'paused' ? 'resume' : 'pause', now = Date.now(); if (p.kind === 'session') chronos({ t: 'focus', op, now }); else if (p.kind === 'timer') chronos({ t: 'timerDo', id: p.id, op, now }); else chronos({ t: 'sw', op, now }); dispatch({ t: 'palette', open: false }) } } as Cmd] : []),
      { id: 'c-il', label: 'Enter The Interlude', group: 'Chronos', run: () => chronos({ t: 'interludeOpen', minutes: state.chronos.interlude.minutes, returnView: state.view, resumeSession: false }) },
      { id: 'c-quiet', label: state.chronos.prefs.quiet ? 'Quiet mode: show metrics again' : 'Quiet mode: hide academic metrics', group: 'Chronos', run: () => { chronos({ t: 'prefs', patch: { quiet: !state.chronos.prefs.quiet } }); dispatch({ t: 'palette', open: false }) } },
      { id: 'c-streak', label: state.chronos.prefs.showStreak ? 'Hide consistency streak' : 'Show consistency streak', group: 'Chronos', run: () => { chronos({ t: 'prefs', patch: { showStreak: !state.chronos.prefs.showStreak } }); dispatch({ t: 'palette', open: false }) } },
      { id: 'c-float', label: state.chronos.prefs.floating ? 'Hide floating timer' : 'Show floating timer', group: 'Chronos', run: () => { chronos({ t: 'prefs', patch: { floating: !state.chronos.prefs.floating } }); dispatch({ t: 'palette', open: false }) } },
      { id: 'focus', label: state.focus ? 'Exit focus mode' : 'Enter focus mode', group: 'Actions', hint: 'f', run: () => { dispatch({ t: 'focus' }); dispatch({ t: 'palette', open: false }) } },
      { id: 'motion', label: state.reduced ? 'Turn reduced motion off' : 'Turn reduced motion on', group: 'Actions', run: () => { dispatch({ t: 'reduced', on: !state.reduced }); dispatch({ t: 'palette', open: false }) } },
      { id: 'sidebar', label: state.sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation', group: 'Layout', hint: 'b', run: () => { dispatch({ t: 'sidebar' }); dispatch({ t: 'palette', open: false }) } },
      { id: 'inspector', label: state.inspectorOpen ? 'Hide inspector' : 'Show inspector', group: 'Layout', hint: 'i', run: () => { dispatch({ t: 'inspector' }); dispatch({ t: 'palette', open: false }) } },
      ...(['compact', 'comfortable', 'immersive'] as Density[]).map((d): Cmd => ({ id: `density-${d}`, label: `Density: ${d}`, group: 'Layout', run: () => { dispatch({ t: 'density', view: state.view, density: d }); dispatch({ t: 'palette', open: false }) } })),
      { id: 'density-default', label: 'Density: workspace default', group: 'Layout', run: () => { dispatch({ t: 'density', view: state.view, density: null }); dispatch({ t: 'palette', open: false }) } },
      sim('loading', 'Preview loading state'), sim('empty', 'Preview empty state'), sim('error', 'Preview error state'), sim('offline', 'Preview offline state'), sim('none', 'Clear previewed state'),
      ...ITEMS.map((i): Cmd => ({ id: `item-${i.id}`, label: i.title, group: 'Learning items', hint: i.type, run: () => go('learn', i.id) })),
    ]
  }, [state.focus, state.reduced, state.sidebarCollapsed, state.inspectorOpen, state.view, state.chronos, hasClock, dispatch, go, goChronos, chronos])
}

export function Palette() {
  const { state, dispatch } = useApp()
  const cmds = useCommands()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useMemo(() => cmds.filter((c) => (c.label + ' ' + c.group).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 12), [cmds, q])
  const close = () => dispatch({ t: 'palette', open: false })

  useEffect(() => {
    if (!state.palette) return
    const prev = document.activeElement as HTMLElement | null
    input.current?.focus()
    return () => prev?.focus()  // return focus to where the user was
  }, [state.palette])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); list[active]?.run() }
    else if (e.key === 'Tab') e.preventDefault() // focus trap: the input is the only tab stop
  }
  return (
    <AnimatePresence>
      {state.palette && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-canvas/80 px-4 pt-[14vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: D.palette }} onMouseDown={close}>
          <motion.div role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKey} onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-xl border border-edge bg-surface" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -6, opacity: 0 }} transition={{ duration: D.palette, ease: EASE }}>
            <input ref={input} role="combobox" aria-expanded aria-controls="palette-list" aria-activedescendant={list[active] ? `cmd-${list[active].id}` : undefined} aria-label="Search commands, topics and items"
              value={q} onChange={(e) => { setQ(e.target.value); setActive(0) }} placeholder="Search or run a command..." className="w-full border-b border-line bg-transparent px-5 py-4 text-lg outline-none focus-visible:outline-none" />
            <ul id="palette-list" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto py-2">
              {list.length === 0 && <li className="px-5 py-6 text-sm text-muted">No matches for &ldquo;{q}&rdquo;.</li>}
              {list.map((c, i) => (
                <li key={c.id} id={`cmd-${c.id}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => c.run()}
                  className={cx('flex cursor-pointer items-center justify-between gap-4 px-5 py-2.5 text-sm', i === active && 'bg-canvas text-accent')}>
                  <span>{c.label}<span className="ml-3 text-xs text-muted">{c.group}</span></span>{c.hint && <Kbd>{c.hint}</Kbd>}
                </li>))}
            </ul>
            <p className="border-t border-line px-5 py-2 text-xs text-muted"><Kbd>Up</Kbd> <Kbd>Down</Kbd> to move &middot; <Kbd>Enter</Kbd> to run &middot; <Kbd>Esc</Kbd> to close</p>
          </motion.div>
        </motion.div>)}
    </AnimatePresence>
  )
}
