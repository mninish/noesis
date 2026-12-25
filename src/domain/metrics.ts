// Metric helpers. Learning metrics never read academic tasks, and vice versa.
import type { AcademicTask, ItemType, LearningItem, Progress } from './types'

export type Learning = Record<string, Progress>
const FACTOR = { beginner: 1.4, familiar: 1.0, strong: 0.65 } as const // demonstration defaults, unvalidated

export function coverage(items: LearningItem[], learning: Learning) {
  const studied = items.filter((i) => learning[i.id]?.status === 'studied').length
  return { studied, total: items.length, pct: items.length ? (studied / items.length) * 100 : null }
}

/** Share of items that have any evidence. This is evidence coverage, not proficiency. */
export function evidenceCoverage(items: LearningItem[], learning: Learning) {
  const withEvidence = items.filter((i) => learning[i.id]?.evidence).length
  return { withEvidence, total: items.length, pct: items.length ? (withEvidence / items.length) * 100 : null }
}

/** Mean latest ASSESSED score for facts. Unassessed items are excluded, never counted as zero. */
export function factRetention(items: LearningItem[], learning: Learning) {
  const facts = items.filter((i) => i.type === 'fact')
  const scores = facts.map((i) => learning[i.id]?.evidence).filter((e) => e && e.assessed).map((e) => e!.score)
  return { assessed: scores.length, total: facts.length, pct: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null }
}

/** Effort-weighted completion; falls back to equal weights if any estimate is missing, and says so. */
export function academicCompletion(tasks: AcademicTask[]) {
  if (!tasks.length) return { pct: null, weighting: 'equal' as const }
  const effort = tasks.every((t) => t.estimateMinutes !== null)
  const w = (t: AcademicTask) => (effort ? (t.estimateMinutes as number) : 1)
  const total = tasks.reduce((s, t) => s + w(t), 0)
  const done = tasks.filter((t) => t.work === 'work_completed').reduce((s, t) => s + w(t), 0)
  return { pct: total ? (done / total) * 100 : null, weighting: effort ? ('effort' as const) : ('equal' as const) }
}

export function submissionRate(tasks: AcademicTask[]) {
  const submitted = tasks.filter((t) => t.submission !== 'not_submitted').length
  return { submitted, total: tasks.length }
}

export function remainingMinutes(items: LearningItem[], learning: Learning, level: keyof typeof FACTOR = 'beginner') {
  return Math.round(items.filter((i) => learning[i.id]?.status !== 'studied').reduce((s, i) => s + i.baselineMinutes * FACTOR[level], 0))
}

export const RATING_SCORE = { again: 0, hard: 33, good: 67, easy: 100 } as const

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

/** Proficiency for one item type. Assessed and self-reported evidence are kept apart; neither counts missing evidence as zero. */
export function proficiency(items: LearningItem[], learning: Learning, type: ItemType) {
  const of = items.filter((i) => i.type === type)
  const ev = of.map((i) => learning[i.id]?.evidence).filter((e): e is NonNullable<typeof e> => !!e)
  const assessed = ev.filter((e) => e.assessed).map((e) => e.score)
  const self = ev.filter((e) => !e.assessed).map((e) => e.score)
  return { total: of.length, assessed: mean(assessed), nAssessed: assessed.length, selfReported: mean(self), nSelf: self.length }
}

export function fcpDistribution(items: LearningItem[], learning: Learning) {
  return (['fact', 'concept', 'practice'] as ItemType[]).map((type) => {
    const of = items.filter((i) => i.type === type)
    const studied = of.filter((i) => learning[i.id]?.status === 'studied').length
    return { type, total: of.length, studied, minutes: of.reduce((s, i) => s + i.baselineMinutes, 0) }
  })
}

export function topicSummary(items: LearningItem[], learning: Learning, topicId: string) {
  const of = items.filter((i) => i.topicId === topicId)
  const studied = of.filter((i) => learning[i.id]?.status === 'studied').length
  return { total: of.length, studied, pct: of.length ? (studied / of.length) * 100 : null, minutes: of.reduce((s, i) => s + i.baselineMinutes, 0),
    byType: (['fact', 'concept', 'practice'] as ItemType[]).map((t) => ({ type: t, count: of.filter((i) => i.type === t).length })) }
}

/** Whole days from `today` to `date` (both YYYY-MM-DD). Negative means overdue. */
export function daysUntil(date: string, today: string) {
  return Math.round((Date.parse(date) - Date.parse(today)) / 86400000)
}
