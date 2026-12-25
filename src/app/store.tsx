import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { AcademicTask, Attempt, Density, Evidence, ItemStatus, Progress, Rating } from '../domain/types'
import { ITEMS, TASKS, TOPICS } from '../fixtures/sample'
import { RATING_SCORE } from '../domain/metrics'
import { chronosReducer, initialChronos, type ChronosAction, type ChronosState, type ChronosTab, CHRONOS_TABS } from './chronosState'

export type View = 'overview' | 'explorer' | 'learn' | 'recall' | 'practice' | 'academic' | 'chronos'
export type Sim = 'none' | 'loading' | 'empty' | 'error' | 'offline'
export const DEFAULT_DENSITY: Record<View, Density> = { overview: 'compact', explorer: 'compact', learn: 'immersive', recall: 'immersive', practice: 'comfortable', academic: 'compact', chronos: 'comfortable' }
export type Drawer = 'nav' | 'inspector' | null
const VIEWS: View[] = ['overview', 'explorer', 'learn', 'recall', 'practice', 'academic', 'chronos']

export interface State {
  onboarded: boolean
  profile: { name: string; elective: string; minutes: number }
  view: View; topicId: string; itemId: string
  focus: boolean; reduced: boolean; sim: Sim; palette: boolean
  learning: Record<string, Progress>; tasks: AcademicTask[]
  notes: Record<string, string>
  attempts: Attempt[]; sessionStart: number
  toast: string | null; introPlayed: boolean
  density: Partial<Record<View, Density>>       // manual overrides; absent = workspace default
  sidebarCollapsed: boolean; inspectorOpen: boolean; drawer: Drawer
  expanded: string[]                             // expanded nodes of the subject hierarchy
  taskId: string | null
  ui: Record<string, unknown>                    // per-workspace UI state kept while navigating
  chronos: ChronosState
}

type Action =
  | { t: 'onboard'; profile: State['profile'] }
  | { t: 'nav'; view: View; itemId?: string; topicId?: string; tab?: ChronosTab }
  | { t: 'topic'; topicId: string }
  | { t: 'focus'; on?: boolean } | { t: 'reduced'; on: boolean } | { t: 'sim'; sim: Sim } | { t: 'palette'; open: boolean }
  | { t: 'status'; itemId: string; status: ItemStatus }
  | { t: 'evidence'; itemId: string; evidence: Evidence }
  | { t: 'rate'; cardId: string; itemId: string; rating: Rating }
  | { t: 'newPass' }
  | { t: 'task'; id: string; patch: Partial<AcademicTask> }
  | { t: 'note'; itemId: string; text: string }
  | { t: 'toast'; msg: string | null } | { t: 'intro' }
  | { t: 'density'; view: View; density: Density | null }
  | { t: 'sidebar' } | { t: 'inspector'; on?: boolean } | { t: 'drawer'; drawer: Drawer }
  | { t: 'expand'; id: string; on?: boolean }
  | { t: 'selectTask'; id: string | null }
  | { t: 'ui'; key: string; value: unknown }
  | { t: 'c'; a: ChronosAction }

// Seed: a few items studied; one studied item has NO evidence (shows "unassessed").
function seed(): Record<string, Progress> {
  const p: Record<string, Progress> = Object.fromEntries(ITEMS.map((i) => [i.id, { status: 'not_started', evidence: null } as Progress]))
  p.i1 = { status: 'studied', evidence: { score: 67, assessed: true, source: 'Recall result (sample)' } }
  p.i2 = { status: 'studied', evidence: { score: 50, assessed: false, source: 'Self-report (sample)' } }
  p.i4 = { status: 'studied', evidence: null }
  p.i5 = { status: 'learning', evidence: null }
  return p
}

export function parseHash(hash: string): { view: View; itemId?: string; tab?: ChronosTab } {
  const [, v, id] = hash.split('/')
  const view = (VIEWS as string[]).includes(v) ? (v as View) : 'overview'
  const tab = view === 'chronos' ? CHRONOS_TABS.find(([t]) => t === id)?.[0] : undefined
  return { view, itemId: view !== 'chronos' && id && ITEMS.some((i) => i.id === id) ? id : undefined, tab }
}

export function initialState(): State {
  const h = parseHash(typeof window === 'undefined' ? '' : window.location.hash)
  const chronos = initialChronos()
  if (h.tab) chronos.tab = h.tab
  const item = ITEMS.find((i) => i.id === h.itemId) ?? ITEMS[5]
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return {
    onboarded: false, profile: { name: '', elective: '', minutes: 60 }, view: h.view, topicId: item.topicId, itemId: item.id,
    focus: false, reduced, sim: 'none', palette: false, learning: seed(), tasks: TASKS, notes: {}, attempts: [], sessionStart: 0, toast: null, introPlayed: false,
    density: {}, sidebarCollapsed: false, inspectorOpen: true, drawer: null, expanded: ['subject', 'u1'], taskId: null, ui: {}, chronos,
  }
}

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case 'onboard': return { ...s, onboarded: true, profile: a.profile }
    case 'nav': {
      const chronos = a.tab ? { ...s.chronos, tab: a.tab } : s.chronos
      const item = ITEMS.find((i) => i.id === a.itemId)
      return { ...s, view: a.view, itemId: item?.id ?? s.itemId, topicId: item?.topicId ?? a.topicId ?? s.topicId, palette: false, drawer: null, chronos }
    }
    case 'topic': { const first = ITEMS.find((i) => i.topicId === a.topicId); return { ...s, topicId: a.topicId, itemId: first?.id ?? s.itemId } }
    case 'focus': return { ...s, focus: a.on ?? !s.focus }
    case 'reduced': return { ...s, reduced: a.on }
    case 'sim': return { ...s, sim: a.sim, palette: false }
    case 'palette': return { ...s, palette: a.open }
    case 'status': return { ...s, learning: { ...s.learning, [a.itemId]: { ...s.learning[a.itemId], status: a.status } } }
    case 'evidence': return { ...s, learning: { ...s.learning, [a.itemId]: { ...s.learning[a.itemId], evidence: a.evidence } } }
    case 'rate': {
      const prev = s.learning[a.itemId]
      const evidence: Evidence = { score: RATING_SCORE[a.rating], assessed: true, source: 'Recall result (this session)' }
      return { ...s, attempts: [...s.attempts, { cardId: a.cardId, rating: a.rating }],
        learning: { ...s.learning, [a.itemId]: { status: prev.status === 'not_started' ? 'learning' : prev.status, evidence } } }
    }
    case 'newPass': return { ...s, sessionStart: s.attempts.length }
    case 'task': return { ...s, tasks: s.tasks.map((t) => (t.id === a.id ? { ...t, ...a.patch } : t)) }
    case 'note': return { ...s, notes: { ...s.notes, [a.itemId]: a.text } }
    case 'toast': return { ...s, toast: a.msg }
    case 'intro': return { ...s, introPlayed: true }
    case 'density': { const d = { ...s.density }; if (a.density) d[a.view] = a.density; else delete d[a.view]; return { ...s, density: d } }
    case 'sidebar': return { ...s, sidebarCollapsed: !s.sidebarCollapsed }
    case 'inspector': return { ...s, inspectorOpen: a.on ?? !s.inspectorOpen }
    case 'drawer': return { ...s, drawer: a.drawer }
    case 'expand': { const has = s.expanded.includes(a.id); const on = a.on ?? !has; return { ...s, expanded: on ? (has ? s.expanded : [...s.expanded, a.id]) : s.expanded.filter((x) => x !== a.id) } }
    case 'selectTask': return { ...s, taskId: a.id }
    case 'ui': return { ...s, ui: { ...s.ui, [a.key]: a.value } }
    case 'c': {
      const chronos = chronosReducer(s.chronos, a.a)
      // Starting a focus session enters distraction-free focus mode on the Chronos workspace.
      if (a.a.t === 'focusStart') return { ...s, chronos, focus: true, view: 'chronos', palette: false, drawer: null }
      if (a.a.t === 'interludeOpen') return { ...s, chronos, palette: false, drawer: null }
      return { ...s, chronos }
    }
  }
}

interface Ctx { state: State; dispatch: (a: Action) => void; go: (view: View, itemId?: string) => void; toast: (m: string) => void; chronos: (a: ChronosAction) => void; goChronos: (tab: ChronosTab) => void }
const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const go = useCallback((view: View, itemId?: string) => {
    dispatch({ t: 'nav', view, itemId })
    window.location.hash = `/${view}${itemId ? `/${itemId}` : ''}`
  }, [])
  const toast = useCallback((m: string) => dispatch({ t: 'toast', msg: m }), [])
  const chronos = useCallback((a: ChronosAction) => dispatch({ t: 'c', a }), [])
  const goChronos = useCallback((tab: ChronosTab) => { dispatch({ t: 'nav', view: 'chronos', tab }); window.location.hash = `/chronos/${tab}` }, [])
  useEffect(() => {
    const on = () => { const h = parseHash(window.location.hash); dispatch({ t: 'nav', view: h.view, itemId: h.itemId, tab: h.tab }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { document.documentElement.dataset.reduced = String(state.reduced) }, [state.reduced])
  useEffect(() => {
    if (!state.toast) return
    const id = window.setTimeout(() => dispatch({ t: 'toast', msg: null }), 3500)
    return () => window.clearTimeout(id)
  }, [state.toast])
  const value = useMemo(() => ({ state, dispatch, go, toast, chronos, goChronos }), [state, go, toast, chronos, goChronos])
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp must be used inside AppProvider')
  return c
}
/** Like useState, but the value survives navigation between workspaces (kept in memory for the session). */
export function useWs<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const { state, dispatch } = useApp()
  const value = key in state.ui ? (state.ui[key] as T) : initial
  const set = useCallback((v: T | ((p: T) => T)) => {
    dispatch({ t: 'ui', key, value: typeof v === 'function' ? (v as (p: T) => T)(value) : v })
  }, [dispatch, key, value])
  return [value, set]
}
export const densityOf = (s: State, view: View): Density => s.density[view] ?? DEFAULT_DENSITY[view]
export const topicOf = (id: string) => TOPICS.find((t) => t.id === id)!
