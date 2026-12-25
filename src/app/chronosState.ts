// Chronos state and reducer. Lives inside the main store; every time-dependent action receives `now`, so tests can control the clock.
import { finish, isActive, newClock, pause, resume, start, elapsedMs, pausedTotalMs, type Clock } from '../domain/clock'
import type { Activity, ItemType, SessionRecord, SessionType } from '../domain/types'
import { HISTORY, PRESETS, defaultPlannedRest } from '../fixtures/chronos'

export type ChronosTab = 'overview' | 'timer' | 'stopwatch' | 'focus' | 'interlude' | 'rhythm' | 'history'
export const CHRONOS_TABS: [ChronosTab, string][] = [['overview', 'Overview'], ['timer', 'Timer'], ['stopwatch', 'Stopwatch'], ['focus', 'Focus Sessions'], ['interlude', 'The Interlude'], ['rhythm', 'Study Rhythm'], ['history', 'Session History']]
export type SoundKind = 'silence' | 'cafe' | 'rain' | 'library' | 'fireplace'

export interface TimerItem { id: string; label: string; category: Activity; durationMs: number; clock: Clock; compact: boolean }
export interface Lap { n: number; splitMs: number; totalMs: number }
export interface StopwatchState { clock: Clock; laps: Lap[]; label: string; subjectId: string; itemId: string }
export interface FocusConfig {
  subjectId: string; unitId: string; topicId: string; itemId: string; fcp: 'any' | ItemType; activity: Exclude<Activity, 'rest'>; taskKind: string
  mode: 'countdown' | 'stopwatch' | 'pomodoro'; focusMin: number; breakMin: number; cycles: number; intention: string
}
export interface FocusSession {
  id: string; config: FocusConfig; phase: 'running' | 'awaiting-break' | 'finished'; cycle: number; clock: Clock
  activeDoneMs: number; pausedDoneMs: number; startedAt: number
}
export interface Drink { id: string; kind: 'Water' | 'Coffee' | 'Tea' | 'Milk' | 'Other'; at: number; note: string }
export interface InterludeState { open: boolean; minutes: number; clock: Clock; sound: SoundKind; volume: number; reflection: string; returnView: string; resumeSession: boolean; recorded: SessionRecord | null }
export interface Prefs { notify: 'off' | 'in-app' | 'browser'; chime: boolean; floating: boolean; showStreak: boolean; quiet: boolean }

export interface ChronosState {
  seq: number; tab: ChronosTab; timers: TimerItem[]; presets: { id: string; label: string; minutes: number; category: Activity }[]
  stopwatch: StopwatchState; session: FocusSession | null; summary: SessionRecord | null; interlude: InterludeState
  drinks: Drink[]; sessions: SessionRecord[]; plannedRest: string[]; prefs: Prefs; selectedSessionId: string | null; miniOpen: boolean
  lastCompleted: { label: string; at: number } | null
}

export const DEFAULT_FOCUS: FocusConfig = { subjectId: 'sample-s101', unitId: '', topicId: '', itemId: '', fcp: 'any', activity: 'study', taskKind: '', mode: 'countdown', focusMin: 25, breakMin: 5, cycles: 1, intention: '' }

export function initialChronos(): ChronosState {
  return {
    seq: 1, tab: 'overview', timers: [], presets: PRESETS, stopwatch: { clock: newClock(), laps: [], label: '', subjectId: '', itemId: '' }, session: null, summary: null,
    interlude: { open: false, minutes: 10, clock: newClock(), sound: 'silence', volume: 40, reflection: '', returnView: 'chronos', resumeSession: false, recorded: null },
    drinks: [], sessions: HISTORY, plannedRest: defaultPlannedRest(), selectedSessionId: null, miniOpen: false, lastCompleted: null,
    prefs: { notify: 'in-app', chime: false, floating: false, showStreak: true, quiet: false },
  }
}

export type ChronosAction =
  | { t: 'tab'; tab: ChronosTab } | { t: 'selectSession'; id: string | null } | { t: 'miniOpen'; on?: boolean }
  | { t: 'prefs'; patch: Partial<Prefs> } | { t: 'restDay'; day: string }
  | { t: 'timerAdd'; label: string; durationMs: number; category: Activity }
  | { t: 'timerDo'; id: string; op: 'start' | 'pause' | 'resume' | 'reset' | 'remove' | 'compact'; now: number }
  | { t: 'timerDone'; id: string; now: number }
  | { t: 'presetAdd'; label: string; minutes: number; category: Activity } | { t: 'presetRemove'; id: string }
  | { t: 'sw'; op: 'start' | 'pause' | 'resume' | 'reset' | 'lap' | 'end'; now: number }
  | { t: 'swSet'; patch: Partial<Pick<StopwatchState, 'label' | 'subjectId' | 'itemId'>> }
  | { t: 'focusStart'; config: FocusConfig; now: number }
  | { t: 'focus'; op: 'pause' | 'resume' | 'blockDone' | 'end' | 'nextCycle' | 'skipBreak'; now: number }
  | { t: 'summaryClose' } | { t: 'reflect'; id: string; text: string }
  | { t: 'interludeOpen'; minutes: number; returnView: string; resumeSession: boolean }
  | { t: 'interlude'; op: 'begin' | 'pause' | 'resume' | 'done' | 'leave'; now: number }
  | { t: 'interludeSet'; patch: Partial<Pick<InterludeState, 'minutes' | 'sound' | 'volume' | 'reflection'>> }
  | { t: 'drinkAdd'; kind: Drink['kind']; at: number; note: string } | { t: 'drinkRemove'; id: string }

const mapTimer = (s: ChronosState, id: string, f: (t: TimerItem) => TimerItem) => ({ ...s, timers: s.timers.map((t) => (t.id === id ? f(t) : t)) })

function record(s: ChronosState, p: Omit<SessionRecord, 'id' | 'simulated'>): [ChronosState, SessionRecord] {
  const rec: SessionRecord = { ...p, id: `R-${String(s.seq).padStart(4, '0')}`, simulated: false }
  return [{ ...s, seq: s.seq + 1, sessions: [...s.sessions, rec] }, rec]
}

function endSession(s: ChronosState, now: number, early: boolean): ChronosState {
  const f = s.session
  if (!f) return s
  const c = finish(f.clock, now, f.config.mode === 'stopwatch' ? undefined : f.config.focusMin * 60000)
  const active = f.activeDoneMs + c.accumulatedMs, paused = f.pausedDoneMs + c.pausedMs
  const cfg = f.config
  const [next, rec] = record(s, {
    subjectId: cfg.subjectId, unitId: cfg.unitId || undefined, topicId: cfg.topicId || undefined, itemId: cfg.itemId || undefined, activity: cfg.activity,
    fcp: cfg.itemId ? null : cfg.fcp === 'any' ? null : cfg.fcp, type: cfg.mode as SessionType, taskKind: cfg.taskKind || undefined,
    start: f.startedAt, end: now, activeMs: active, pausedMs: paused, plannedMs: cfg.mode === 'stopwatch' ? null : cfg.focusMin * 60000 * cfg.cycles,
    intention: cfg.intention || undefined, status: early ? 'ended-early' : 'completed',
  })
  return { ...next, session: null, summary: rec, lastCompleted: { label: early ? 'Session ended' : 'Session complete', at: now } }
}

export function chronosReducer(s: ChronosState, a: ChronosAction): ChronosState {
  switch (a.t) {
    case 'tab': return { ...s, tab: a.tab }
    case 'selectSession': return { ...s, selectedSessionId: a.id }
    case 'miniOpen': return { ...s, miniOpen: a.on ?? !s.miniOpen }
    case 'prefs': return { ...s, prefs: { ...s.prefs, ...a.patch } }
    case 'restDay': return { ...s, plannedRest: s.plannedRest.includes(a.day) ? s.plannedRest.filter((d) => d !== a.day) : [...s.plannedRest, a.day] }
    case 'timerAdd': return { ...s, seq: s.seq + 1, timers: [...s.timers, { id: `T-${s.seq}`, label: a.label || 'Timer', category: a.category, durationMs: a.durationMs, clock: newClock(), compact: false }] }
    case 'timerDo': {
      if (a.op === 'remove') return { ...s, timers: s.timers.filter((t) => t.id !== a.id) }
      return mapTimer(s, a.id, (t) => {
        if (a.op === 'start') return { ...t, clock: start(t.clock.status === 'done' ? newClock() : t.clock, a.now) }
        if (a.op === 'pause') return { ...t, clock: pause(t.clock, a.now) }
        if (a.op === 'resume') return { ...t, clock: resume(t.clock, a.now) }
        if (a.op === 'reset') return { ...t, clock: newClock() }
        return { ...t, compact: !t.compact }
      })
    }
    case 'timerDone': {
      const t = s.timers.find((x) => x.id === a.id)
      if (!t || t.clock.status !== 'running') return s
      return { ...mapTimer(s, a.id, (x) => ({ ...x, clock: finish(x.clock, a.now, x.durationMs) })), lastCompleted: { label: `${t.label} finished`, at: a.now } }
    }
    case 'presetAdd': return { ...s, seq: s.seq + 1, presets: [...s.presets, { id: `P-${s.seq}`, label: a.label || `${a.minutes} min`, minutes: a.minutes, category: a.category }] }
    case 'presetRemove': return { ...s, presets: s.presets.filter((p) => p.id !== a.id) }
    case 'sw': {
      const sw = s.stopwatch, c = sw.clock
      if (a.op === 'start') return { ...s, stopwatch: { ...sw, clock: start(c, a.now) } }
      if (a.op === 'pause') return { ...s, stopwatch: { ...sw, clock: pause(c, a.now) } }
      if (a.op === 'resume') return { ...s, stopwatch: { ...sw, clock: resume(c, a.now) } }
      if (a.op === 'reset') return { ...s, stopwatch: { ...sw, clock: newClock(), laps: [] } }
      if (a.op === 'lap') {
        if (c.status !== 'running') return s
        const total = elapsedMs(c, a.now), prev = sw.laps.length ? sw.laps[sw.laps.length - 1].totalMs : 0
        return { ...s, stopwatch: { ...sw, laps: [...sw.laps, { n: sw.laps.length + 1, splitMs: total - prev, totalMs: total }] } }
      }
      if (!isActive(c)) return s
      const done = finish(c, a.now), startedAt = c.firstStartedAt ?? a.now
      const [next, rec] = record(s, { subjectId: sw.subjectId || 'sample-s101', itemId: sw.itemId || undefined, activity: 'study', fcp: null, type: 'stopwatch', start: startedAt, end: a.now,
        activeMs: done.accumulatedMs, pausedMs: done.pausedMs, plannedMs: null, intention: sw.label || undefined, status: 'completed' })
      return { ...next, stopwatch: { ...sw, clock: newClock(), laps: [] }, summary: rec, lastCompleted: { label: 'Stopwatch session saved', at: a.now } }
    }
    case 'swSet': return { ...s, stopwatch: { ...s.stopwatch, ...a.patch } }
    case 'focusStart': return { ...s, seq: s.seq + 1, summary: null, session: { id: `F-${s.seq}`, config: a.config, phase: 'running', cycle: 1, clock: start(newClock(), a.now), activeDoneMs: 0, pausedDoneMs: 0, startedAt: a.now } }
    case 'focus': {
      const f = s.session
      if (!f) return s
      if (a.op === 'pause') return { ...s, session: { ...f, clock: pause(f.clock, a.now) } }
      if (a.op === 'resume') return { ...s, session: { ...f, clock: resume(f.clock, a.now) } }
      if (a.op === 'end') return endSession(s, a.now, true)
      const cfg = f.config
      if (a.op === 'blockDone') {
        if (f.phase !== 'running') return s
        const c = finish(f.clock, a.now, cfg.focusMin * 60000)
        const folded = { ...f, clock: c, activeDoneMs: f.activeDoneMs + c.accumulatedMs, pausedDoneMs: f.pausedDoneMs + c.pausedMs }
        const hasBreak = cfg.breakMin > 0 && cfg.mode !== 'stopwatch'
        if (f.cycle >= cfg.cycles && !hasBreak) return endSession({ ...s, session: { ...folded, clock: newClock() } }, a.now, false)
        return { ...s, session: { ...folded, phase: 'awaiting-break', clock: newClock() }, lastCompleted: { label: `Focus block ${f.cycle} complete`, at: a.now } }
      }
      if (a.op === 'nextCycle' || a.op === 'skipBreak') {
        if (f.phase !== 'awaiting-break') return s
        if (f.cycle >= cfg.cycles) return endSession(s, a.now, false)
        return { ...s, session: { ...f, phase: 'running', cycle: f.cycle + 1, clock: start(newClock(), a.now) } }
      }
      return s
    }
    case 'summaryClose': return { ...s, summary: null }
    case 'reflect': return { ...s, sessions: s.sessions.map((r) => (r.id === a.id ? { ...r, reflection: a.text } : r)), summary: s.summary && s.summary.id === a.id ? { ...s.summary, reflection: a.text } : s.summary }
    case 'interludeOpen': return { ...s, interlude: { ...s.interlude, open: true, minutes: a.minutes, clock: newClock(), returnView: a.returnView, resumeSession: a.resumeSession, recorded: null, reflection: '' } }
    case 'interlude': {
      const il = s.interlude, dur = il.minutes * 60000
      if (a.op === 'begin') return { ...s, interlude: { ...il, clock: start(newClock(), a.now) } }
      if (a.op === 'pause') return { ...s, interlude: { ...il, clock: pause(il.clock, a.now) } }
      if (a.op === 'resume') return { ...s, interlude: { ...il, clock: resume(il.clock, a.now) } }
      if (a.op === 'done') { if (il.clock.status !== 'running') return s; return { ...s, interlude: { ...il, clock: finish(il.clock, a.now, dur) }, lastCompleted: { label: 'Break complete', at: a.now } } }
      // leave: record a rest session if the break was actually started
      const c = il.clock.status === 'idle' ? il.clock : finish(il.clock, a.now, dur)
      let next: ChronosState = { ...s, interlude: { ...il, open: false, clock: newClock() } }
      if (c.status === 'done' && c.firstStartedAt !== null) {
        const subj = s.session?.config.subjectId ?? 'sample-s101'
        const [n2, rec] = record(next, { subjectId: subj, activity: 'rest', fcp: null, type: 'break', start: c.firstStartedAt, end: a.now, activeMs: c.accumulatedMs, pausedMs: pausedTotalMs(c, a.now), plannedMs: dur, reflection: il.reflection || undefined, status: c.accumulatedMs >= dur ? 'completed' : 'ended-early' })
        next = { ...n2, interlude: { ...n2.interlude, recorded: rec } }
      }
      return next
    }
    case 'interludeSet': return { ...s, interlude: { ...s.interlude, ...a.patch } }
    case 'drinkAdd': return { ...s, seq: s.seq + 1, drinks: [...s.drinks, { id: `D-${s.seq}`, kind: a.kind, at: a.at, note: a.note }].sort((x, y) => x.at - y.at) }
    case 'drinkRemove': return { ...s, drinks: s.drinks.filter((d) => d.id !== a.id) }
  }
}

/** The clock shown in the global mini timer: an active focus session first, then the most recently started timer or stopwatch. */
export interface Primary { kind: 'session' | 'timer' | 'stopwatch'; id: string; label: string; category: string; status: 'running' | 'paused' | 'awaiting-break'; clock: Clock; durationMs: number | null }
export function primaryClock(s: ChronosState): Primary | null {
  if (s.session) {
    const f = s.session
    const label = f.config.intention || `Focus block ${f.cycle}${f.config.mode === 'pomodoro' ? ` of ${f.config.cycles}` : ''}`
    return { kind: 'session', id: f.id, label, category: f.config.activity, status: f.phase === 'awaiting-break' ? 'awaiting-break' : (f.clock.status === 'paused' ? 'paused' : 'running'), clock: f.clock, durationMs: f.config.mode === 'stopwatch' ? null : f.config.focusMin * 60000 }
  }
  const act = s.timers.filter((t) => isActive(t.clock)).sort((x, y) => (y.clock.firstStartedAt ?? 0) - (x.clock.firstStartedAt ?? 0))
  const swActive = isActive(s.stopwatch.clock)
  const t = act[0]
  if (swActive && (!t || (s.stopwatch.clock.firstStartedAt ?? 0) > (t.clock.firstStartedAt ?? 0))) return { kind: 'stopwatch', id: 'sw', label: s.stopwatch.label || 'Stopwatch', category: 'study', status: s.stopwatch.clock.status === 'paused' ? 'paused' : 'running', clock: s.stopwatch.clock, durationMs: null }
  if (t) return { kind: 'timer', id: t.id, label: t.label, category: t.category, status: t.clock.status === 'paused' ? 'paused' : 'running', clock: t.clock, durationMs: t.durationMs }
  return null
}
export const anyRunning = (s: ChronosState) => s.timers.some((t) => t.clock.status === 'running') || s.stopwatch.clock.status === 'running' || s.session?.clock.status === 'running' || s.interlude.clock.status === 'running'
