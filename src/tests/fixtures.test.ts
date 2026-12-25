import { describe, expect, it } from 'vitest'
import { CARDS, EXERCISES, ITEMS, OUTCOMES, SAMPLE_LABEL, SUBJECT, TASKS, TOPICS, UNITS } from '../fixtures/sample'
import { contrast } from '../lib/contrast'

describe('fictional fixtures', () => {
  it('are clearly labelled as sample data', () => {
    expect(SAMPLE_LABEL).toMatch(/SAMPLE/)
    expect(SAMPLE_LABEL).toMatch(/NOT OFFICIAL/)
    expect(SUBJECT.code).toMatch(/^SAMPLE/)
  })
  it('have unique ids and valid references', () => {
    const ids = [...UNITS, ...TOPICS, ...ITEMS, ...CARDS, ...EXERCISES, ...TASKS, ...OUTCOMES].map((x) => x.id)
    expect(new Set(ids).size).toBe(ids.length)
    TOPICS.forEach((t) => expect(UNITS.some((u) => u.id === t.unitId)).toBe(true))
    ITEMS.forEach((i) => expect(TOPICS.some((t) => t.id === i.topicId)).toBe(true))
    CARDS.forEach((c) => expect(ITEMS.some((i) => i.id === c.itemId)).toBe(true))
    EXERCISES.forEach((e) => { expect(ITEMS.some((i) => i.id === e.itemId)).toBe(true); expect(e.hints.length).toBeGreaterThanOrEqual(3) })
  })
  it('keep unknown values as null rather than zero', () => {
    expect(UNITS.some((u) => u.hours === null)).toBe(true)
    expect(SUBJECT.contactHours).toBeNull()
  })
})

describe('Eclipse tokens', () => {
  const canvas = '#141310', surface = '#201e1a'
  const text = { ink: '#f0ebe2', muted: '#a9a093', accent: '#c5af89', facts: '#8cb5dc', concepts: '#b9a1d9', practice: '#8fbaa6', academic: '#d6a66d', danger: '#e59a8b' }
  it.each(Object.entries(text))('%s text meets 4.5:1 on canvas and surface', (_n, c) => {
    expect(contrast(c, canvas)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(c, surface)).toBeGreaterThanOrEqual(4.5)
  })
  it('control edge meets 3:1 and the hairline token does not (decorative only)', () => {
    expect(contrast('#8a8274', surface)).toBeGreaterThanOrEqual(3)
    expect(contrast('#8a8274', canvas)).toBeGreaterThanOrEqual(3)
    expect(contrast('#39352e', canvas)).toBeLessThan(3)
  })
})
