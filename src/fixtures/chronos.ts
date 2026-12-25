// FICTIONAL SAMPLE DATA for Chronos. Every record below is invented and generated deterministically. Not real study evidence.
import { ITEMS, TOPICS, DEMO_TODAY } from './sample'
import type { Activity, ItemType, SessionRecord, SessionType } from '../domain/types'
import { addDays, at, dayKey, rangeDays, weekdayIdx } from '../domain/time'

export const SIM_LABEL = 'SIMULATED HISTORY - FICTIONAL - NOT REAL STUDY EVIDENCE'

export const SUBJECTS = [
  { id: 'sample-s101', code: 'SAMPLE-S101', title: 'Interactive Web Scripting', hasStructure: true },
  { id: 'sample-s102', code: 'SAMPLE-S102', title: 'Data Handling Basics', hasStructure: false },
  { id: 'sample-s103', code: 'SAMPLE-S103', title: 'Interface Design Practice', hasStructure: false },
] as const
export const subjectTitle = (id: string) => SUBJECTS.find((s) => s.id === id)?.title ?? id

export const PRESETS = [
  { id: 'p1', label: 'Pomodoro focus', minutes: 25, category: 'study' as Activity },
  { id: 'p2', label: 'Deep block', minutes: 50, category: 'study' as Activity },
  { id: 'p3', label: 'Quick recall', minutes: 10, category: 'revision' as Activity },
  { id: 'p4', label: 'Short break', minutes: 5, category: 'rest' as Activity },
]

// Seeded generator so the history is stable between runs and in tests.
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const pick = <T,>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)]

export const HISTORY_DAYS = 84
export function buildHistory(today = DEMO_TODAY): SessionRecord[] {
  const r = rng(20261219), out: SessionRecord[] = []
  let n = 0
  for (const day of rangeDays(addDays(today, -(HISTORY_DAYS - 1)), today)) {
    if (weekdayIdx(day) === 6) continue                 // Sundays are planned rest days in the demo
    if (r() > (day === today ? 0.5 : 0.82)) continue    // some ordinary days with no study at all
    let clock = 8 + Math.floor(r() * 3)
    const count = 1 + Math.floor(r() * 3)
    for (let s = 0; s < count; s++) {
      const roll = r()
      const activity: Activity = roll < 0.66 ? 'study' : roll < 0.84 ? 'academic' : 'revision'
      const subjectId = pick(r, ['sample-s101', 'sample-s101', 'sample-s101', 'sample-s102', 'sample-s103'])
      const type: SessionType = pick(r, ['countdown', 'pomodoro', 'stopwatch'])
      const plannedMin = pick(r, [25, 25, 45, 50, 90])
      const active = Math.round(plannedMin * (0.7 + r() * 0.35)) * 60000
      const paused = Math.floor(r() * 6) * 60000
      const fcp: ItemType | null = activity === 'academic' ? null : pick(r, ['fact', 'concept', 'practice', 'practice'] as ItemType[])
      let itemId: string | undefined, topicId: string | undefined, unitId: string | undefined
      if (subjectId === 'sample-s101' && activity !== 'academic') {
        const pool = ITEMS.filter((i) => !fcp || i.type === fcp)
        const it = pick(r, pool); itemId = it.id; topicId = it.topicId; unitId = TOPICS.find((t) => t.id === it.topicId)!.unitId
      }
      const start = at(day, clock, Math.floor(r() * 4) * 15)
      const ended = r() > 0.12
      out.push({ id: `S-${String(++n).padStart(4, '0')}`, subjectId, unitId, topicId, itemId, activity, fcp, type, taskKind: activity === 'academic' ? pick(r, ['Assignment', 'Practical manual', 'Micro-project']) : undefined,
        start, end: start + active + paused, activeMs: ended ? active : Math.round(active * 0.6), pausedMs: paused, plannedMs: type === 'stopwatch' ? null : plannedMin * 60000,
        reflection: r() < 0.2 ? pick(r, ['Clearer after the second pass.', 'Distracted early, better later.', 'Needs another practice round.', 'Good rhythm today.']) : undefined,
        status: ended ? 'completed' : 'ended-early', simulated: true })
      clock += Math.ceil((plannedMin + 15) / 60) + 1
      if (r() < 0.55) {   // a short rest after some blocks
        const br = pick(r, [5, 10, 15]) * 60000, bs = at(day, clock, 0)
        out.push({ id: `S-${String(++n).padStart(4, '0')}`, subjectId, activity: 'rest', fcp: null, type: 'break', start: bs, end: bs + br, activeMs: br, pausedMs: 0, plannedMs: br, status: 'completed', simulated: true })
      }
    }
  }
  return out
}
export const HISTORY = buildHistory()
export const defaultPlannedRest = (today = DEMO_TODAY) => rangeDays(addDays(today, -(HISTORY_DAYS - 1)), addDays(today, 14)).filter((d) => weekdayIdx(d) === 6)
export const todayKeyFor = (ms: number) => dayKey(ms)
