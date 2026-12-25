// Pure analytics over session records. Time is a separate dimension: nothing here touches proficiency, coverage or academic completion.
import type { Activity, ItemType, SessionRecord } from './types'
import { addDays, dayKey, rangeDays, weekdayIdx, weekStart } from './time'

export interface Filters { from?: string; to?: string; subject?: string; type?: string; activity?: string }
export const mins = (ms: number) => ms / 60000

export function filterSessions(all: SessionRecord[], f: Filters) {
  return all.filter((s) => {
    const d = dayKey(s.start)
    return (!f.from || d >= f.from) && (!f.to || d <= f.to) && (!f.subject || f.subject === 'all' || s.subjectId === f.subject)
      && (!f.type || f.type === 'all' || s.type === f.type) && (!f.activity || f.activity === 'all' || s.activity === f.activity)
  })
}

export type DayTotals = Record<Activity, number> & { day: string; total: number; sessions: number }
const blank = (day: string): DayTotals => ({ day, study: 0, academic: 0, revision: 0, rest: 0, total: 0, sessions: 0 })

/** Minutes per day split by activity. `total` excludes rest. Days with no records are present with zeros. */
export function dailyTotals(all: SessionRecord[], from: string, to: string): DayTotals[] {
  const map = new Map(rangeDays(from, to).map((d) => [d, blank(d)]))
  for (const s of all) {
    const row = map.get(dayKey(s.start)); if (!row) continue
    row[s.activity] += mins(s.activeMs); row.sessions += 1
    if (s.activity !== 'rest') row.total += mins(s.activeMs)
  }
  return [...map.values()]
}

export function weeklyTotals(all: SessionRecord[], from: string, to: string) {
  const weeks = new Map<string, DayTotals>()
  for (const d of dailyTotals(all, from, to)) {
    const w = weekStart(d.day), row = weeks.get(w) ?? blank(w)
    ;(['study', 'academic', 'revision', 'rest', 'total', 'sessions'] as const).forEach((k) => { row[k] += d[k] })
    weeks.set(w, row)
  }
  return [...weeks.values()]
}

/** Sum of active minutes grouped by `key`, largest first. Rest is excluded unless `includeRest`. */
export function sumBy(all: SessionRecord[], key: (s: SessionRecord) => string | null, includeRest = false) {
  const m = new Map<string, number>()
  for (const s of all) { if (!includeRest && s.activity === 'rest') continue; const k = key(s); if (k) m.set(k, (m.get(k) ?? 0) + mins(s.activeMs)) }
  return [...m.entries()].map(([name, minutes]) => ({ name, minutes })).sort((a, b) => b.minutes - a.minutes)
}

export function studyVsRest(all: SessionRecord[]) {
  const rest = all.filter((s) => s.activity === 'rest').reduce((t, s) => t + mins(s.activeMs), 0)
  const study = all.filter((s) => s.activity !== 'rest').reduce((t, s) => t + mins(s.activeMs), 0)
  return { study, rest }
}

export function studyVsAcademic(all: SessionRecord[]) {
  const sum = (p: (s: SessionRecord) => boolean) => all.filter(p).reduce((t, s) => t + mins(s.activeMs), 0)
  return { selfStudy: sum((s) => s.activity === 'study' || s.activity === 'revision'), academic: sum((s) => s.activity === 'academic') }
}

/** Estimated (from item baselines, given) versus actual active minutes on sessions linked to a topic. */
export function estimatedVsActual(all: SessionRecord[], topics: { id: string; title: string; estimateMin: number }[]) {
  return topics.map((t) => ({ name: t.title, estimated: t.estimateMin, actual: Math.round(all.filter((s) => s.topicId === t.id && s.activity !== 'rest').reduce((a, s) => a + mins(s.activeMs), 0)) }))
}

export function heatLevel(minutes: number) { return minutes <= 0 ? 0 : minutes < 30 ? 1 : minutes < 75 ? 2 : minutes < 120 ? 3 : 4 }

export function weekdayPattern(all: SessionRecord[], from: string, to: string) {
  const days = dailyTotals(all, from, to), sums = Array(7).fill(0), counts = Array(7).fill(0)
  for (const d of days) { const i = weekdayIdx(d.day); sums[i] += d.total; counts[i] += 1 }
  return sums.map((s, i) => ({ idx: i, avg: counts[i] ? Math.round(s / counts[i]) : 0 }))
}

/**
 * Optional, rest-friendly consistency count. Walks back from `today`: a day continues the run if it has study time OR is a planned rest day.
 * Today without study yet never breaks it. Returns studied days in the run (rest days bridge, they are not counted as study).
 */
export function consistency(all: SessionRecord[], plannedRest: string[], today: string, minActiveMin = 10) {
  const studied = new Set(all.filter((s) => s.activity !== 'rest' && mins(s.activeMs) >= minActiveMin).map((s) => dayKey(s.start)))
  const rest = new Set(plannedRest)
  let run = 0, bridged = 0, d = studied.has(today) ? today : addDays(today, -1)
  for (let i = 0; i < 400; i++, d = addDays(d, -1)) {
    if (studied.has(d)) run++
    else if (rest.has(d)) bridged++
    else break
  }
  return { run, bridged, studiedDays: studied.size }
}

export const fcpName: Record<ItemType, string> = { fact: 'Fact', concept: 'Concept', practice: 'Practice' }
