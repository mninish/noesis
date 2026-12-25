import { describe, expect, it } from 'vitest'
import { elapsedMs, finish, fmtClock, fmtLap, isCountdownDue, newClock, pause, pausedTotalMs, progress, remainingMs, resume, start } from '../domain/clock'

const T0 = 1_000_000
const S = 1000

describe('timestamp clock', () => {
  it('measures elapsed time from timestamps, not ticks', () => {
    const c = start(newClock(), T0)
    expect(elapsedMs(c, T0)).toBe(0)
    expect(elapsedMs(c, T0 + 90 * S)).toBe(90_000)       // a throttled tab that only "ticks" once still reads correctly
  })
  it('pause freezes elapsed time and resume continues from it', () => {
    let c = start(newClock(), T0)
    c = pause(c, T0 + 10 * S)
    expect(elapsedMs(c, T0 + 10 * S)).toBe(10_000)
    expect(elapsedMs(c, T0 + 500 * S)).toBe(10_000)       // frozen while paused
    c = resume(c, T0 + 70 * S)
    expect(elapsedMs(c, T0 + 80 * S)).toBe(20_000)        // 10 s before + 10 s after
  })
  it('tracks paused duration across several pauses', () => {
    let c = start(newClock(), T0)
    c = pause(c, T0 + 10 * S); c = resume(c, T0 + 40 * S)      // 30 s paused
    c = pause(c, T0 + 50 * S)
    expect(pausedTotalMs(c, T0 + 80 * S)).toBe(60_000)           // 30 s done + 30 s in progress
    c = resume(c, T0 + 80 * S)
    expect(c.pausedMs).toBe(60_000)
    expect(elapsedMs(c, T0 + 90 * S)).toBe(30_000)               // active: 10 + 10 + 10
  })
  it('ignores invalid transitions', () => {
    const idle = newClock()
    expect(pause(idle, T0)).toBe(idle)
    expect(resume(idle, T0)).toBe(idle)
    const run = start(idle, T0)
    expect(start(run, T0 + S)).toBe(run)
  })
  it('countdown remaining, progress and due detection', () => {
    const dur = 60 * S, c = start(newClock(), T0)
    expect(remainingMs(c, dur, T0 + 15 * S)).toBe(45_000)
    expect(progress(c, dur, T0 + 15 * S)).toBeCloseTo(0.25)
    expect(isCountdownDue(c, dur, T0 + 59 * S)).toBe(false)
    expect(isCountdownDue(c, dur, T0 + 60 * S)).toBe(true)
    expect(remainingMs(c, dur, T0 + 999 * S)).toBe(0)           // never negative
  })
  it('records completion at exactly the duration even when detected late', () => {
    const dur = 60 * S
    const done = finish(start(newClock(), T0), T0 + 75 * S, dur)
    expect(done.status).toBe('done')
    expect(done.accumulatedMs).toBe(60_000)
    expect(finish(done, T0 + 200 * S)).toBe(done)
  })
  it('a paused countdown does not complete', () => {
    const c = pause(start(newClock(), T0), T0 + 20 * S)
    expect(isCountdownDue(c, 60 * S, T0 + 9999 * S)).toBe(false)
  })
  it('formats time (countdowns round up)', () => {
    expect(fmtClock(0)).toBe('00:00')
    expect(fmtClock(65_000)).toBe('01:05')
    expect(fmtClock(3_725_000)).toBe('1:02:05')
    expect(fmtClock(1_200, 'ceil')).toBe('00:02')
    expect(fmtClock(-5)).toBe('00:00')
    expect(fmtLap(61_234)).toBe('01:01.2')
  })
})
