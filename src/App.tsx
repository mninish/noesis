import { Suspense, lazy, useCallback, useEffect, useRef, useSyncExternalStore, type ComponentType } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { AppProvider, densityOf, useApp, type View } from './app/store'
import { D, EASE } from './app/motion'
import { Button, Kbd, StateBox } from './design-system/ui'
import { Onboarding } from './features/Onboarding'
import { Overview } from './features/Overview'
import { Explorer } from './features/Explorer'
import { Learn } from './features/Learn'
import { Recall } from './features/Recall'
import { Practice } from './features/Practice'
import { Academic } from './features/Academic'
import { Palette } from './features/Palette'
import { Toolbar } from './shell/Toolbar'
import { NAV, SidebarContent } from './shell/Sidebar'
import { InspectorContent } from './shell/Inspector'
import { Drawer } from './shell/Drawer'
import { ChronosRuntime } from './app/ChronosRuntime'
import { FloatingTimer } from './shell/MiniTimer'

const Chronos = lazy(() => import('./features/chronos/Chronos'))
const Interlude = lazy(() => import('./features/interlude/Interlude'))
const VIEW: Record<View, ComponentType> = { overview: Overview, explorer: Explorer, learn: Learn, recall: Recall, practice: Practice, academic: Academic, chronos: Chronos }

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => window.matchMedia(query).matches, () => false)
}

function useGlobalKeys() {
  const { state, dispatch, go } = useApp()
  const pending = useRef(false)
  useEffect(() => {
    let timer = 0
    const onKey = (e: KeyboardEvent) => {
      if (state.chronos.interlude.open) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dispatch({ t: 'palette', open: !state.palette }); return }
      const el = e.target as HTMLElement
      if (state.palette || state.drawer || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable) return
      if (e.key === 'Escape' && state.focus) { dispatch({ t: 'focus', on: false }); return }
      if (pending.current) {
        pending.current = false
        const hit = NAV.find((n) => n.key === e.key.toLowerCase())
        if (hit) { e.preventDefault(); go(hit.id) }
        return
      }
      if (e.key === 'g') { pending.current = true; window.clearTimeout(timer); timer = window.setTimeout(() => { pending.current = false }, 1000) }
      else if (e.key === 'f') dispatch({ t: 'focus' })
      else if (e.key === 'i') dispatch({ t: 'inspector' })
      else if (e.key === 'b') dispatch({ t: 'sidebar' })
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(timer) }
  }, [state.palette, state.focus, state.drawer, state.chronos.interlude.open, dispatch, go])
}

function Shell() {
  const { state, dispatch } = useApp()
  useGlobalKeys()
  const wideNav = useMedia('(min-width: 1024px)')
  const wideInspector = useMedia('(min-width: 1280px)')
  const main = useRef<HTMLElement>(null)
  const scrolls = useRef<Partial<Record<View, number>>>({})
  const lock = useRef(false)   // true while one workspace swaps for another, so layout clamping cannot overwrite saved positions
  const viewRef = useRef<View>(state.view)
  const Active = VIEW[state.view]
  const density = densityOf(state, state.view)

  // Remember each workspace's scroll position and restore it when returning.
  useEffect(() => { lock.current = true; viewRef.current = state.view }, [state.view])
  const saveScroll = useCallback(() => { if (!lock.current && main.current) scrolls.current[viewRef.current] = main.current.scrollTop }, [])
  const restoreScroll = useCallback(() => {
    if (main.current) main.current.scrollTop = scrolls.current[state.view] ?? 0
    requestAnimationFrame(() => { lock.current = false })
  }, [state.view])

  const clear = () => dispatch({ t: 'sim', sim: 'none' })
  let body: React.ReactNode = <Suspense fallback={<StateBox kind="loading" title="Opening workspace" text="Loading this part of the app." />}><Active /></Suspense>
  if (state.sim === 'loading') body = <StateBox kind="loading" title="Preparing your workspace" text="Reading local data. This is a preview of the loading state." action={<Button onClick={clear}>Stop preview</Button>} />
  if (state.sim === 'empty') body = <StateBox kind="empty" title="Nothing here yet" text="When there is no data, this is how an empty view reads: what is missing and what to do next." action={<Button onClick={clear}>Back to sample data</Button>} />
  if (state.sim === 'error') body = <StateBox kind="error" title="This view could not load" text="Nothing was lost. Your local data is untouched. Preview of the error state." action={<Button variant="solid" onClick={clear}>Try again</Button>} />
  const showSide = wideNav && !state.focus
  const showInspector = wideInspector && state.inspectorOpen && !state.focus

  const interludeOpen = state.chronos.interlude.open
  return (
    <>
    <div className="relative flex h-dvh flex-col overflow-hidden" data-focus={state.focus} inert={interludeOpen || undefined}>
      <a className="skip" href="#main">Skip to workspace</a>
      <Toolbar wideNav={wideNav} wideInspector={wideInspector} />
      <div className="flex min-h-0 flex-1">
        <AnimatePresence initial={false}>
          {showSide && (
            <motion.nav key="side" aria-label="Primary" className="shrink-0 overflow-y-auto overflow-x-hidden border-r border-line" initial={{ width: 0 }} animate={{ width: state.sidebarCollapsed ? 56 : 236 }} exit={{ width: 0 }} transition={{ duration: D.sidebar, ease: EASE }}>
              <SidebarContent collapsed={state.sidebarCollapsed} />
            </motion.nav>)}
        </AnimatePresence>
        <main id="main" ref={main} tabIndex={0} aria-label="Workspace" className="relative min-w-0 flex-1 overflow-y-auto" onScroll={saveScroll}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={state.view + state.sim} className="ws" data-density={density} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} onAnimationStart={restoreScroll}
              exit={{ opacity: 0, transition: { duration: D.hover } }} transition={{ duration: D.workspace, ease: EASE }}>{body}</motion.div>
          </AnimatePresence>
          <AnimatePresence>{state.focus && (
            <motion.p key="fp" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: D.focus, ease: EASE }} className="fixed bottom-4 right-4 z-30 border border-line bg-surface px-3 py-1.5 text-xs text-muted">Focus mode &middot; <Kbd>Esc</Kbd> or <Kbd>f</Kbd> to exit</motion.p>)}</AnimatePresence>
        </main>
        <AnimatePresence initial={false}>
          {showInspector && (
            <motion.aside key="insp" aria-label="Inspector" tabIndex={0} className="shrink-0 overflow-y-auto overflow-x-hidden border-l border-line" initial={{ width: 0, opacity: 0 }} animate={{ width: 320, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: D.inspector, ease: EASE }}>
              <div className="w-80"><InspectorContent headingId="insp-h" /></div>
            </motion.aside>)}
        </AnimatePresence>
      </div>
      <Drawer open={!wideNav && state.drawer === 'nav'} side="left" label="Navigation" onClose={() => dispatch({ t: 'drawer', drawer: null })}><SidebarContent collapsed={false} /></Drawer>
      <Drawer open={!wideInspector && state.drawer === 'inspector'} side="right" label="Inspector" onClose={() => dispatch({ t: 'drawer', drawer: null })}><InspectorContent headingId="insp-drawer-h" /></Drawer>
      <Palette />
      <ChronosRuntime />
      <FloatingTimer />
      <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
        <AnimatePresence>{state.toast && (
          <motion.p key={state.toast} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: D.drop, ease: EASE }} className="border border-accent bg-surface px-4 py-2 text-sm">{state.toast}</motion.p>)}
        </AnimatePresence>
      </div>
    </div>
    <AnimatePresence>{interludeOpen && <Suspense fallback={null}><Interlude key="il" /></Suspense>}</AnimatePresence>
    </>
  )
}

function Gate() {
  const { state } = useApp()
  return <MotionConfig reducedMotion={state.reduced ? 'always' : 'user'}>{state.onboarded ? <Shell /> : <Onboarding />}</MotionConfig>
}

export default function App() { return <AppProvider><Gate /></AppProvider> }
