// One model builder feeds the single shared Inspector. Each workspace only decides WHAT is selected, not how it is drawn.
import type { ReactNode } from 'react'
import { useApp, topicOf, type State } from '../app/store'
import { useMetrics } from '../app/useMetrics'
import { TypeTag } from '../design-system/ui'
import { ITEMS, OUTCOMES, SUBJECT, TASKS, TOPICS, UNITS, EXERCISES, CARDS } from '../fixtures/sample'
import { SUBM, STATUS, WORK } from '../domain/labels'
import { topicSummary } from '../domain/metrics'
import { recallQueue } from '../lib/recall'
import type { SubmissionStatus, WorkStatus } from '../domain/types'
import { primaryClock } from '../app/chronosState'
import { dailyTotals } from '../domain/analytics'
import { useChronosData } from '../features/chronos/common'
import { addDays, dayKey, hhmm, longDay } from '../domain/time'
import { fmtClock, fmtMinutes, elapsedMs } from '../domain/clock'
import { subjectTitle, SIM_LABEL } from '../fixtures/chronos'
import { ACT_LABEL } from '../viz/palette'

export interface InspectorModel {
  kind: string; title: string
  fields: { label: string; value: ReactNode }[]
  meters?: { label: string; value: number | null; tone?: 'accent' | 'academic'; detail?: string }[]
  controls?: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }[]
  actions?: { label: string; onClick: () => void; variant?: 'solid' | 'line' }[]
  note?: string
}

const evidenceText = (s: State, id: string) => {
  const e = s.learning[id].evidence
  return e ? `${e.score}% - ${e.assessed ? 'assessed' : 'self-reported'} (${e.source})` : 'Unassessed'
}

export function useInspectorModel(): InspectorModel {
  const { state, dispatch, go } = useApp()
  const m = useMetrics()
  const { today } = useChronosData()
  const itemModel = (id: string, kind: string): InspectorModel => {
    const item = ITEMS.find((i) => i.id === id)!
    const e = state.learning[id].evidence
    return {
      kind, title: item.title,
      fields: [
        { label: 'Type', value: <TypeTag type={item.type} /> }, { label: 'Topic', value: topicOf(item.topicId).title },
        { label: 'Baseline effort', value: `${item.baselineMinutes} min` }, { label: 'Study status', value: STATUS[state.learning[id].status] },
        { label: 'Evidence', value: evidenceText(state, id) }],
      meters: [{ label: 'Evidence score', value: e ? e.score : null, detail: e ? (e.assessed ? 'Assessed' : 'Self-reported, not assessed') : 'No evidence yet' }],
      controls: [{ label: 'Study status', value: state.learning[id].status, options: Object.entries(STATUS) as [string, string][], onChange: (v) => dispatch({ t: 'status', itemId: id, status: v as keyof typeof STATUS }) }],
      actions: [{ label: 'Open in Deep Learning', onClick: () => go('learn', id) }],
      note: 'Origin: derived learning item (fictional). Your status and evidence are personal records.',
    }
  }

  const quiet = state.chronos.prefs.quiet
  const base = inner()
  return quiet && base.meters ? { ...base, meters: undefined, note: `${base.note ?? ''} Metrics are hidden in quiet mode.`.trim() } : base

  function inner(): InspectorModel {
  switch (state.view) {
    case 'chronos': {
      const sel = state.chronos.sessions.find((x) => x.id === state.chronos.selectedSessionId)
      if (sel && state.chronos.tab === 'history') {
        const it = ITEMS.find((i) => i.id === sel.itemId), tp = TOPICS.find((t) => t.id === sel.topicId)
        return { kind: sel.simulated ? 'Session (simulated record)' : 'Session (recorded in this tab)', title: `${sel.id}: ${subjectTitle(sel.subjectId)}`,
          fields: [{ label: 'Date', value: longDay(dayKey(sel.start)) }, { label: 'Time', value: `${hhmm(sel.start)} to ${hhmm(sel.end)}` }, { label: 'Activity', value: ACT_LABEL[sel.activity] }, { label: 'Type', value: sel.type },
            { label: 'Topic / item', value: [tp?.title, it?.title].filter(Boolean).join(' / ') || 'Not linked' }, { label: 'Active', value: fmtMinutes(sel.activeMs) }, { label: 'Paused', value: fmtMinutes(sel.pausedMs) },
            { label: 'Planned', value: sel.plannedMs ? fmtMinutes(sel.plannedMs) : 'Open-ended' }, { label: 'Status', value: sel.status === 'completed' ? 'Completed' : 'Ended early' }, { label: 'Reflection', value: sel.reflection ?? 'None' }],
          actions: it ? [{ label: 'Open learning item', onClick: () => go('learn', it.id) }] : undefined, note: `${sel.simulated ? SIM_LABEL + '. ' : ''}Time is not evidence: this session does not change coverage, proficiency or academic completion.` }
      }
      const p = primaryClock(state.chronos), now = Date.now()
      if (p) return { kind: 'Active clock', title: p.label, fields: [{ label: 'Kind', value: p.kind }, { label: 'Status', value: p.status }, { label: 'Category', value: p.category }, { label: 'Elapsed', value: fmtClock(elapsedMs(p.clock, now)) }],
        note: 'Timers are timestamp-based and live in this tab only.' }
      const w = dailyTotals(state.chronos.sessions, addDays(today, -6), today)
      return { kind: 'Chronos', title: 'Last 7 days', fields: [{ label: 'Study and academic', value: fmtMinutes(w.reduce((t, d) => t + d.total, 0) * 60000) }, { label: 'Rest', value: fmtMinutes(w.reduce((t, d) => t + d.rest, 0) * 60000) }, { label: 'Sessions', value: String(w.reduce((t, d) => t + d.sessions, 0)) }],
        note: `${SIM_LABEL}. Select a session in Session History to inspect it.` }
    }
    case 'explorer': {
      const t = TOPICS.find((x) => x.id === state.topicId) ?? TOPICS[0]
      const u = UNITS.find((x) => x.id === t.unitId)!
      const sum = topicSummary(ITEMS, state.learning, t.id)
      const outcomes = OUTCOMES.filter((o) => o.unitIds.includes(u.id))
      return {
        kind: 'Selected topic', title: t.title,
        fields: [{ label: 'Unit', value: `${u.id.slice(1)}. ${u.title}` }, { label: 'Unit hours', value: u.hours === null ? 'Not provided' : `${u.hours} h` },
          { label: 'Learning items', value: `${sum.total} (${sum.byType.map((b) => `${b.count} ${b.type[0].toUpperCase()}`).join(' / ')})` },
          { label: 'Baseline effort', value: `${sum.minutes} min` }, { label: 'Outcomes', value: outcomes.map((o) => o.code).join(', ') || 'None' }],
        meters: [{ label: 'Topic coverage', value: sum.pct, detail: `${sum.studied} of ${sum.total} studied` }],
        actions: [{ label: 'Study this topic', variant: 'solid', onClick: () => go('learn', ITEMS.find((i) => i.topicId === t.id)!.id) }],
        note: 'Layers: official structure (fixture) / derived items / your records.',
      }
    }
    case 'learn': return itemModel(state.itemId, 'Learning item')
    case 'recall': {
      const card = recallQueue(state)[0]
      if (!card) return { kind: 'Recall', title: 'Queue clear', fields: [{ label: 'Attempts this tab', value: String(state.attempts.length) }], note: 'Intervals are simulated until a scheduling engine exists.' }
      const base = itemModel(card.itemId, 'Linked item')
      return { ...base, fields: [...base.fields, { label: 'Attempts on this card', value: String(state.attempts.filter((a) => a.cardId === card.id).length) }],
        actions: [{ label: 'Open linked item', onClick: () => go('learn', card.itemId) }], note: 'Rating a card adds assessed recall evidence to this item only.' }
    }
    case 'practice': {
      const idx = typeof state.ui['practice.idx'] === 'number' ? (state.ui['practice.idx'] as number) : 0
      const ex = EXERCISES[idx] ?? EXERCISES[0]
      const base = itemModel(ex.itemId, `Exercise ${idx + 1} (${ex.kind})`)
      return { ...base, note: 'Practice evidence is self-reported in this prototype.' }
    }
    case 'academic': {
      const t = state.tasks.find((x) => x.id === state.taskId)
      if (!t) return { kind: 'Coursework', title: 'No task selected', fields: [{ label: 'Work completed', value: m.acad.pct === null ? 'No tasks' : `${Math.round(m.acad.pct)}%` }, { label: 'Submitted or checked', value: `${m.subm.submitted}/${m.subm.total}` }],
        note: 'Select a task to see details. Coursework never changes self-study proficiency.' }
      const base = TASKS.find((x) => x.id === t.id)!
      return {
        kind: base.kind, title: t.title,
        fields: [{ label: 'Deadline', value: t.deadline ?? 'Not set' }, { label: 'Estimate', value: t.estimateMinutes ? `${t.estimateMinutes} min` : 'Not set' }],
        controls: [
          { label: 'Work status', value: t.work, options: Object.entries(WORK) as [string, string][], onChange: (v) => { dispatch({ t: 'task', id: t.id, patch: { work: v as WorkStatus } }); dispatch({ t: 'toast', msg: 'Academic status updated. Self-study numbers are unchanged.' }) } },
          { label: 'Submission status', value: t.submission, options: Object.entries(SUBM) as [string, string][], onChange: (v) => dispatch({ t: 'task', id: t.id, patch: { submission: v as SubmissionStatus } }) }],
        meters: [{ label: 'Academic completion (all tasks)', value: m.acad.pct, tone: 'academic', detail: m.acad.weighting === 'effort' ? 'Weighted by effort' : 'Equal weights (an estimate is missing)' }],
        note: 'Updating coursework never changes self-study proficiency.',
      }
    }
    default: return {
      kind: 'Subject', title: SUBJECT.title,
      fields: [{ label: 'Code (placeholder)', value: SUBJECT.code }, { label: 'Units / items', value: `${UNITS.length} / ${ITEMS.length}` }, { label: 'Contact hours', value: 'Not provided' },
        { label: 'Cards in revision queue', value: `${recallQueue(state).length} (simulated due)` }, { label: 'Estimated remaining effort', value: `${m.remaining} min (beginner estimate)` }],
      meters: [{ label: 'Curriculum coverage', value: m.cover.pct, detail: `${m.cover.studied} of ${m.cover.total} items studied` }],
      note: `${CARDS.length} sample flashcards, ${EXERCISES.length} sample exercises. All fictional.`,
    }
  }
  }
}
