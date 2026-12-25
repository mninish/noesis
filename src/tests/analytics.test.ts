import { describe, expect, it } from 'vitest'
import { consistency, dailyTotals, estimatedVsActual, filterSessions, heatLevel, studyVsAcademic, studyVsRest, sumBy, weekdayPattern, weeklyTotals } from '../domain/analytics'
import { HISTORY, SIM_LABEL, buildHistory, defaultPlannedRest } from '../fixtures/chronos'
import { addDays, at, dayKey, weekdayIdx } from '../domain/time'
import type { SessionRecord } from '../domain/types'

const mk = (day: string, minutes: number, extra: Partial<SessionRecord> = {}): SessionRecord => ({ id: `${day}-${minutes}-${Math.random()}`, subjectId: 'sample-s101', activity: 'study', fcp: null, type: 'countdown', start: at(day, 10), end: at(day, 10) + minutes * 60000, activeMs: minutes * 60000, pausedMs: 0, plannedMs: null, status: 'completed', simulated: false, ...extra })
const TODAY = '2026-12-19'

describe('fictional history', () => {
  it('is deterministic, simulated, and leaves planned rest Sundays empty', () => {
    expect(buildHistory().length).toBe(HISTORY.length)
    expect(JSON.stringify(buildHistory()[5])).toBe(JSON.stringify(HISTORY[5]))
    expect(HISTORY.every((s) => s.simulated)).toBe(true)
    expect(SIM_LABEL).toMatch(/SIMULATED/)
    expect(HISTORY.some((s) => weekdayIdx(dayKey(s.start)) === 6)).toBe(false)
    expect(HISTORY.length).toBeGreaterThan(80)
  })
  it('links only real fixture items and topics', () => {
    expect(HISTORY.filter((s) => s.itemId).every((s) => !!s.topicId && s.subjectId === 'sample-s101')).toBe(true)
  })
})

describe('aggregation', () => {
  it('handles empty datasets', () => {
    expect(dailyTotals([], '2026-12-01', '2026-12-03').every((d) => d.total === 0 && d.sessions === 0)).toBe(true)
    expect(weeklyTotals([], '2026-12-01', '2026-12-20').length).toBeGreaterThan(0)
    expect(sumBy([], (s) => s.subjectId)).toEqual([])
    expect(studyVsRest([])).toEqual({ study: 0, rest: 0 })
    expect(weekdayPattern([], '2026-12-01', '2026-12-14').every((d) => d.avg === 0)).toBe(true)
  })
  it('fills days with no sessions with zeros and keeps rest out of the study total', () => {
    const rows = dailyTotals([mk('2026-12-02', 30), mk('2026-12-02', 10, { activity: 'rest' })], '2026-12-01', '2026-12-03')
    expect(rows.map((r) => r.total)).toEqual([0, 30, 0])
    expect(rows[1].rest).toBe(10)
    expect(rows[1].sessions).toBe(2)
  })
  it('splits self-study, revision, academic and rest', () => {
    const l = [mk('2026-12-02', 30), mk('2026-12-02', 20, { activity: 'revision' }), mk('2026-12-02', 40, { activity: 'academic' }), mk('2026-12-02', 5, { activity: 'rest' })]
    expect(studyVsAcademic(l)).toEqual({ selfStudy: 50, academic: 40 })
    expect(studyVsRest(l)).toEqual({ study: 90, rest: 5 })
  })
  it('filters by date, subject, type and activity', () => {
    const l = [mk('2026-12-02', 30), mk('2026-12-10', 30, { subjectId: 'sample-s102', type: 'stopwatch', activity: 'academic' })]
    expect(filterSessions(l, { from: '2026-12-05' })).toHaveLength(1)
    expect(filterSessions(l, { subject: 'sample-s102' })).toHaveLength(1)
    expect(filterSessions(l, { type: 'countdown', activity: 'study' })).toHaveLength(1)
    expect(filterSessions(l, { subject: 'all', type: 'all', activity: 'all' })).toHaveLength(2)
  })
  it('estimated versus actual: topics without sessions show zero actual time, never invented evidence', () => {
    const r = estimatedVsActual([mk('2026-12-02', 30, { topicId: 't1' })], [{ id: 't1', title: 'A', estimateMin: 60 }, { id: 't2', title: 'B', estimateMin: 40 }])
    expect(r).toEqual([{ name: 'A', estimated: 60, actual: 30 }, { name: 'B', estimated: 40, actual: 0 }])
  })
  it('maps minutes to five heat levels', () => {
    expect([0, 10, 45, 100, 200].map(heatLevel)).toEqual([0, 1, 2, 3, 4])
  })
})

describe('optional rest-friendly consistency', () => {
  const rest = defaultPlannedRest(TODAY)
  it('planned rest days bridge the run and are not counted as study days', () => {
    // Studied 19 (today) down to 14, then Sunday 13 is a planned rest day, then Saturday 12 is studied, then an unplanned empty Friday 11
    const days = ['2026-12-19', '2026-12-18', '2026-12-17', '2026-12-16', '2026-12-15', '2026-12-14', '2026-12-12']
    const r = consistency(days.map((d) => mk(d, 30)), rest, TODAY)
    expect(r.run).toBe(7)         // 19..14 and 12; the planned rest day 13 bridges them
    expect(r.bridged).toBe(1)     // Sunday 13
    expect(r.studiedDays).toBe(7)
  })
  it('an empty today does not break the run', () => {
    const r = consistency(['2026-12-18', '2026-12-17'].map((d) => mk(d, 30)), rest, TODAY)
    expect(r.run).toBe(2)
  })
  it('an unplanned empty day ends the run, and very short sessions do not count', () => {
    expect(consistency([mk('2026-12-19', 30), mk('2026-12-17', 30)], rest, TODAY).run).toBe(1)
    expect(consistency([mk('2026-12-19', 5)], rest, TODAY).run).toBe(0)
    expect(consistency([], rest, TODAY).run).toBe(0)
  })
  it('a history with no activity gives zero, not an error', () => {
    expect(consistency([], [], addDays(TODAY, 0)).studiedDays).toBe(0)
  })
})
