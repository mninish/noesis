import { describe, expect, it } from 'vitest'
import { DEFAULT_FOCUS, chronosReducer, initialChronos, primaryClock, type ChronosAction, type ChronosState } from '../app/chronosState'
import { elapsedMs } from '../domain/clock'

const T0 = 1_800_000_000_000, S = 1000
const run = (s: ChronosState, ...as: ChronosAction[]) => as.reduce(chronosReducer, s)
const fresh = () => initialChronos()

describe('timers', () => {
  it('runs several timers independently', () => {
    let s = run(fresh(), { t: 'timerAdd', label: 'A', durationMs: 60 * S, category: 'study' }, { t: 'timerAdd', label: 'B', durationMs: 120 * S, category: 'revision' })
    const [a, b] = s.timers.map((t) => t.id)
    s = run(s, { t: 'timerDo', id: a, op: 'start', now: T0 }, { t: 'timerDo', id: b, op: 'start', now: T0 + 10 * S }, { t: 'timerDo', id: a, op: 'pause', now: T0 + 20 * S })
    expect(elapsedMs(s.timers[0].clock, T0 + 100 * S)).toBe(20_000)
    expect(elapsedMs(s.timers[1].clock, T0 + 100 * S)).toBe(90_000)
  })
  it('completes a due timer once and ignores a second completion', () => {
    let s = run(fresh(), { t: 'timerAdd', label: 'A', durationMs: 60 * S, category: 'study' })
    const id = s.timers[0].id
    s = run(s, { t: 'timerDo', id, op: 'start', now: T0 }, { t: 'timerDone', id, now: T0 + 61 * S })
    expect(s.timers[0].clock.status).toBe('done')
    expect(s.timers[0].clock.accumulatedMs).toBe(60_000)
    expect(run(s, { t: 'timerDone', id, now: T0 + 90 * S })).toBe(s)
  })
  it('reset returns to idle and a done timer can restart', () => {
    let s = run(fresh(), { t: 'timerAdd', label: 'A', durationMs: 10 * S, category: 'study' })
    const id = s.timers[0].id
    s = run(s, { t: 'timerDo', id, op: 'start', now: T0 }, { t: 'timerDone', id, now: T0 + 10 * S }, { t: 'timerDo', id, op: 'start', now: T0 + 20 * S })
    expect(s.timers[0].clock.status).toBe('running')
    expect(run(s, { t: 'timerDo', id, op: 'reset', now: T0 }).timers[0].clock.status).toBe('idle')
  })
  it('saves and removes presets', () => {
    const n = fresh().presets.length
    let s = run(fresh(), { t: 'presetAdd', label: 'Mine', minutes: 7, category: 'study' })
    expect(s.presets.length).toBe(n + 1)
    s = run(s, { t: 'presetRemove', id: s.presets[s.presets.length - 1].id })
    expect(s.presets.length).toBe(n)
  })
})

describe('stopwatch', () => {
  it('records laps as split and total, then saves a session with active and paused time', () => {
    let s = run(fresh(), { t: 'sw', op: 'start', now: T0 }, { t: 'sw', op: 'lap', now: T0 + 30 * S }, { t: 'sw', op: 'pause', now: T0 + 40 * S }, { t: 'sw', op: 'resume', now: T0 + 100 * S }, { t: 'sw', op: 'lap', now: T0 + 120 * S })
    expect(s.stopwatch.laps.map((l) => [l.splitMs, l.totalMs])).toEqual([[30_000, 30_000], [30_000, 60_000]])
    const before = s.sessions.length
    s = run(s, { t: 'sw', op: 'end', now: T0 + 130 * S })
    const rec = s.sessions[s.sessions.length - 1]
    expect(s.sessions.length).toBe(before + 1)
    expect(rec).toMatchObject({ type: 'stopwatch', activeMs: 70_000, pausedMs: 60_000, simulated: false, status: 'completed' })
    expect(s.stopwatch.clock.status).toBe('idle')
  })
  it('lap does nothing unless running', () => {
    const s = fresh()
    expect(run(s, { t: 'sw', op: 'lap', now: T0 }).stopwatch.laps).toHaveLength(0)
  })
})

describe('focus sessions', () => {
  const cfg = { ...DEFAULT_FOCUS, focusMin: 25, breakMin: 5, intention: 'Practice validation', itemId: 'i9', topicId: 't3', unitId: 'u1' }
  it('records a countdown session at the planned duration and never touches anything else', () => {
    let s = run(fresh(), { t: 'focusStart', config: cfg, now: T0 }, { t: 'focus', op: 'pause', now: T0 + 5 * 60 * S }, { t: 'focus', op: 'resume', now: T0 + 8 * 60 * S })
    expect(primaryClock(s)?.kind).toBe('session')
    s = run(s, { t: 'focus', op: 'blockDone', now: T0 + 30 * 60 * S })      // completes: 5 + 22 active... capped at 25 min
    expect(s.session?.phase).toBe('awaiting-break')
    s = run(s, { t: 'focus', op: 'skipBreak', now: T0 + 31 * 60 * S })
    expect(s.session).toBeNull()
    const rec = s.summary!
    expect(rec).toMatchObject({ type: 'countdown', activity: 'study', itemId: 'i9', status: 'completed', intention: 'Practice validation', simulated: false })
    expect(rec.activeMs).toBe(25 * 60 * S)
    expect(rec.pausedMs).toBe(3 * 60 * S)
  })
  it('pomodoro runs several blocks and records one session with the total', () => {
    let s = run(fresh(), { t: 'focusStart', config: { ...cfg, mode: 'pomodoro', cycles: 2, focusMin: 10, breakMin: 5 }, now: T0 })
    s = run(s, { t: 'focus', op: 'blockDone', now: T0 + 10 * 60 * S })
    expect(s.session).toMatchObject({ phase: 'awaiting-break', cycle: 1 })
    s = run(s, { t: 'focus', op: 'nextCycle', now: T0 + 16 * 60 * S })
    expect(s.session).toMatchObject({ phase: 'running', cycle: 2 })
    s = run(s, { t: 'focus', op: 'blockDone', now: T0 + 26 * 60 * S }, { t: 'focus', op: 'skipBreak', now: T0 + 26 * 60 * S })
    expect(s.summary).toMatchObject({ type: 'pomodoro', activeMs: 20 * 60 * S, plannedMs: 20 * 60 * S, status: 'completed' })
  })
  it('ending early records an ended-early session with the active time so far', () => {
    let s = run(fresh(), { t: 'focusStart', config: { ...cfg, mode: 'stopwatch' }, now: T0 }, { t: 'focus', op: 'end', now: T0 + 12 * 60 * S })
    expect(s.summary).toMatchObject({ type: 'stopwatch', activeMs: 12 * 60 * S, plannedMs: null, status: 'ended-early' })
    s = run(s, { t: 'reflect', id: s.summary!.id, text: 'Good.' })
    expect(s.sessions[s.sessions.length - 1].reflection).toBe('Good.')
  })
})

describe('the Interlude and the mini timer', () => {
  it('records a rest session when a break is left, and marks an early return as ended-early', () => {
    let s = run(fresh(), { t: 'interludeOpen', minutes: 10, returnView: 'chronos', resumeSession: false }, { t: 'interlude', op: 'begin', now: T0 }, { t: 'interlude', op: 'leave', now: T0 + 4 * 60 * S })
    const rec = s.sessions[s.sessions.length - 1]
    expect(s.interlude.open).toBe(false)
    expect(rec).toMatchObject({ activity: 'rest', type: 'break', activeMs: 4 * 60 * S, status: 'ended-early' })
    s = run(s, { t: 'interludeOpen', minutes: 5, returnView: 'chronos', resumeSession: false }, { t: 'interlude', op: 'begin', now: T0 }, { t: 'interlude', op: 'done', now: T0 + 6 * 60 * S }, { t: 'interlude', op: 'leave', now: T0 + 7 * 60 * S })
    expect(s.sessions[s.sessions.length - 1]).toMatchObject({ activeMs: 5 * 60 * S, status: 'completed' })
  })
  it('leaving without starting records nothing', () => {
    const n = fresh().sessions.length
    expect(run(fresh(), { t: 'interludeOpen', minutes: 5, returnView: 'chronos', resumeSession: false }, { t: 'interlude', op: 'leave', now: T0 }).sessions.length).toBe(n)
  })
  it('chooses the primary clock: session first, then the most recently started', () => {
    let s = run(fresh(), { t: 'timerAdd', label: 'A', durationMs: 60 * S, category: 'study' }, { t: 'timerAdd', label: 'B', durationMs: 60 * S, category: 'study' })
    expect(primaryClock(s)).toBeNull()
    s = run(s, { t: 'timerDo', id: s.timers[0].id, op: 'start', now: T0 }, { t: 'timerDo', id: s.timers[1].id, op: 'start', now: T0 + S })
    expect(primaryClock(s)?.label).toBe('B')
    s = run(s, { t: 'sw', op: 'start', now: T0 + 2 * S })
    expect(primaryClock(s)?.kind).toBe('stopwatch')
    s = run(s, { t: 'focusStart', config: DEFAULT_FOCUS, now: T0 + 3 * S })
    expect(primaryClock(s)?.kind).toBe('session')
  })
  it('keeps a beverage journal without any totals, and removes entries', () => {
    let s = run(fresh(), { t: 'drinkAdd', kind: 'Tea', at: T0, note: 'ginger' }, { t: 'drinkAdd', kind: 'Water', at: T0 - S, note: '' })
    expect(s.drinks.map((d) => d.kind)).toEqual(['Water', 'Tea'])
    s = run(s, { t: 'drinkRemove', id: s.drinks[0].id })
    expect(s.drinks).toHaveLength(1)
    expect(Object.keys(s)).not.toContain('drinkTotal')
  })
})
