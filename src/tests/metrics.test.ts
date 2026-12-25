import { describe, expect, it } from 'vitest'
import { academicCompletion, coverage, evidenceCoverage, factRetention, remainingMinutes } from '../domain/metrics'
import type { Progress } from '../domain/types'
import { ITEMS, TASKS } from '../fixtures/sample'

const blank = () => Object.fromEntries(ITEMS.map((i) => [i.id, { status: 'not_started', evidence: null } as Progress]))

describe('learning metrics', () => {
  it('shows unassessed (null), not zero, when there is no evidence', () => {
    expect(factRetention(ITEMS, blank()).pct).toBeNull()
  })
  it('excludes unassessed and self-reported facts from retention', () => {
    const l = blank()
    l.i1 = { status: 'studied', evidence: { score: 100, assessed: true, source: 't' } }
    l.i4 = { status: 'studied', evidence: { score: 0, assessed: false, source: 'self' } }
    const r = factRetention(ITEMS, l)
    expect(r.assessed).toBe(1)
    expect(r.pct).toBe(100)
  })
  it('keeps coverage and evidence coverage independent', () => {
    const l = blank()
    l.i1 = { status: 'studied', evidence: null }
    expect(coverage(ITEMS, l).studied).toBe(1)
    expect(evidenceCoverage(ITEMS, l).withEvidence).toBe(0)
  })
  it('only counts remaining work for items not yet studied', () => {
    const l = blank()
    const all = remainingMinutes(ITEMS, l)
    l.i3 = { status: 'studied', evidence: null }
    expect(remainingMinutes(ITEMS, l)).toBe(all - Math.round(30 * 1.4))
    expect(remainingMinutes([], l)).toBe(0)
  })
})

describe('academic metrics', () => {
  it('weights by effort, falling back to equal weights when an estimate is missing', () => {
    expect(academicCompletion(TASKS).weighting).toBe('equal') // fixture has one missing estimate on purpose
    const withAll = TASKS.map((t) => ({ ...t, estimateMinutes: t.estimateMinutes ?? 60 }))
    expect(academicCompletion(withAll).weighting).toBe('effort')
  })
  it('returns null for an empty task list', () => {
    expect(academicCompletion([]).pct).toBeNull()
  })
  it('completing every task cannot change any learning metric', () => {
    const l = blank()
    const before = JSON.stringify([coverage(ITEMS, l), evidenceCoverage(ITEMS, l), factRetention(ITEMS, l)])
    academicCompletion(TASKS.map((t) => ({ ...t, work: 'work_completed' as const })))
    expect(JSON.stringify([coverage(ITEMS, l), evidenceCoverage(ITEMS, l), factRetention(ITEMS, l)])).toBe(before)
  })
})

import { daysUntil, fcpDistribution, proficiency, topicSummary } from '../domain/metrics'

describe('Eclipse 2.0 metrics', () => {
  it('keeps assessed and self-reported proficiency apart, and never reports missing evidence as zero', () => {
    const l = blank()
    expect(proficiency(ITEMS, l, 'concept').assessed).toBeNull()
    expect(proficiency(ITEMS, l, 'concept').selfReported).toBeNull()
    l.i2 = { status: 'studied', evidence: { score: 50, assessed: false, source: 'self' } }
    const p = proficiency(ITEMS, l, 'concept')
    expect(p.assessed).toBeNull()
    expect(p.selfReported).toBe(50)
  })
  it('totals the FCP distribution to the full item list', () => {
    const d = fcpDistribution(ITEMS, blank())
    expect(d.reduce((s, x) => s + x.total, 0)).toBe(ITEMS.length)
  })
  it('summarises a topic and counts days to a deadline', () => {
    expect(topicSummary(ITEMS, blank(), 't1').total).toBe(3)
    expect(daysUntil('2026-12-28', '2026-12-19')).toBe(9)
    expect(daysUntil('2026-12-18', '2026-12-19')).toBe(-1)
  })
})
