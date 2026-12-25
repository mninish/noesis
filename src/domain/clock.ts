// Timestamp-based clock. Pure functions: every transition takes `now` (ms since epoch), so behaviour is testable with controlled timestamps.
// Elapsed time is always derived from timestamps, never counted by ticks, so a throttled tab cannot drift.
export type ClockStatus = 'idle' | 'running' | 'paused' | 'done'
export interface Clock {
  status: ClockStatus
  accumulatedMs: number        // active time before the current run segment
  startedAt: number | null     // start of the current run segment
  pausedAt: number | null      // start of the current pause
  pausedMs: number             // total completed pause time after the first start
  firstStartedAt: number | null
  endedAt: number | null
}
export const newClock = (): Clock => ({ status: 'idle', accumulatedMs: 0, startedAt: null, pausedAt: null, pausedMs: 0, firstStartedAt: null, endedAt: null })

export const elapsedMs = (c: Clock, now: number) => c.accumulatedMs + (c.status === 'running' && c.startedAt !== null ? Math.max(0, now - c.startedAt) : 0)
export const pausedTotalMs = (c: Clock, now: number) => c.pausedMs + (c.status === 'paused' && c.pausedAt !== null ? Math.max(0, now - c.pausedAt) : 0)
export const remainingMs = (c: Clock, durationMs: number, now: number) => Math.max(0, durationMs - elapsedMs(c, now))

export function start(c: Clock, now: number): Clock {
  if (c.status === 'running' || c.status === 'done') return c
  if (c.status === 'paused') return resume(c, now)
  return { ...c, status: 'running', startedAt: now, firstStartedAt: now }
}
export function pause(c: Clock, now: number): Clock {
  if (c.status !== 'running') return c
  return { ...c, status: 'paused', accumulatedMs: elapsedMs(c, now), startedAt: null, pausedAt: now }
}
export function resume(c: Clock, now: number): Clock {
  if (c.status !== 'paused') return c
  return { ...c, status: 'running', startedAt: now, pausedMs: pausedTotalMs(c, now), pausedAt: null }
}
/** Stop the clock. For a countdown, pass `capMs` so completion is recorded at exactly the duration even if detected late. */
export function finish(c: Clock, now: number, capMs?: number): Clock {
  if (c.status === 'done') return c
  const el = elapsedMs(c, now)
  return { ...c, status: 'done', accumulatedMs: capMs === undefined ? el : Math.min(el, capMs), pausedMs: pausedTotalMs(c, now), startedAt: null, pausedAt: null, endedAt: now }
}
export const reset = (): Clock => newClock()
export const isActive = (c: Clock) => c.status === 'running' || c.status === 'paused'

/** Completed when a running countdown has used up its duration. */
export const isCountdownDue = (c: Clock, durationMs: number, now: number) => c.status === 'running' && elapsedMs(c, now) >= durationMs

/** 0..1 fraction of a countdown that has elapsed. */
export const progress = (c: Clock, durationMs: number, now: number) => (durationMs > 0 ? Math.min(1, elapsedMs(c, now) / durationMs) : 0)

/** mm:ss or h:mm:ss. Countdowns round UP so "0:01" shows until the last moment. */
export function fmtClock(ms: number, mode: 'floor' | 'ceil' = 'floor') {
  const s = Math.max(0, mode === 'ceil' ? Math.ceil(ms / 1000) : Math.floor(ms / 1000))
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`
}
/** Stopwatch format with tenths for laps. */
export const fmtLap = (ms: number) => `${fmtClock(ms)}.${Math.floor((Math.max(0, ms) % 1000) / 100)}`
export const fmtMinutes = (ms: number) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min` }
