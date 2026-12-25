import { useMemo } from 'react'
import { useApp } from '../../app/store'
import { useNow } from '../../app/tick'
import { Button, Tag } from '../../design-system/ui'
import { elapsedMs, fmtClock, fmtMinutes, remainingMs, type Clock } from '../../domain/clock'
import { dayKey } from '../../domain/time'
import { DEMO_TODAY, ITEMS, TOPICS, UNITS } from '../../fixtures/sample'
import { subjectTitle } from '../../fixtures/chronos'
import { ACT_LABEL } from '../../viz/palette'
import { primaryClock, type Primary } from '../../app/chronosState'
import type { SessionRecord } from '../../domain/types'

/** Sessions plus the date the analytics treat as "today": the simulated date, or later if a real session was recorded after it. */
export function useChronosData() {
  const { state } = useApp()
  const sessions = state.chronos.sessions
  return useMemo(() => {
    const latest = sessions.reduce((m, s) => { const d = dayKey(s.start); return d > m ? d : m }, DEMO_TODAY)
    return { sessions, today: latest, plannedRest: state.chronos.plannedRest }
  }, [sessions, state.chronos.plannedRest])
}

export function Time({ clock, durationMs, className }: { clock: Clock; durationMs: number | null; className?: string }) {
  const now = useNow() // re-renders on every tick while mounted
  const txt = durationMs === null ? fmtClock(elapsedMs(clock, now)) : clock.status === 'done' ? '00:00' : fmtClock(remainingMs(clock, durationMs, now), 'ceil')
  return <span role="timer" aria-live="off" className={className}>{txt}</span>
}

export function ClockControls({ p, compact = false }: { p: Primary; compact?: boolean }) {
  const { chronos } = useApp()
  const now = () => Date.now()
  const toggle = () => {
    const op = p.status === 'paused' ? 'resume' : 'pause'
    if (p.kind === 'session') chronos({ t: 'focus', op, now: now() })
    else if (p.kind === 'timer') chronos({ t: 'timerDo', id: p.id, op, now: now() })
    else chronos({ t: 'sw', op, now: now() })
  }
  const end = () => {
    if (p.kind === 'session') chronos({ t: 'focus', op: 'end', now: now() })
    else if (p.kind === 'timer') chronos({ t: 'timerDo', id: p.id, op: 'reset', now: now() })
    else chronos({ t: 'sw', op: 'end', now: now() })
  }
  const cls = compact ? 'min-h-8 px-2.5 text-xs' : ''
  return (
    <div className="flex flex-wrap gap-2">
      {p.status !== 'awaiting-break' && <Button className={cls} onClick={toggle}>{p.status === 'paused' ? 'Resume' : 'Pause'}</Button>}
      <Button className={cls} onClick={end}>{p.kind === 'timer' ? 'Reset' : 'End session'}</Button>
    </div>
  )
}

export const useActive = () => { const { state } = useApp(); return primaryClock(state.chronos) }

export function SessionSummary({ rec, onClose, onBreak }: { rec: SessionRecord; onClose: () => void; onBreak?: () => void }) {
  const { chronos, state } = useApp()
  const item = ITEMS.find((i) => i.id === rec.itemId)
  const topic = TOPICS.find((t) => t.id === rec.topicId), unit = UNITS.find((u) => u.id === rec.unitId)
  const rows: [string, string][] = [
    ['Subject', subjectTitle(rec.subjectId)], ['Unit / topic / item', [unit?.title, topic?.title, item?.title].filter(Boolean).join(' / ') || 'Not linked'],
    ['Activity', ACT_LABEL[rec.activity]], ['Type', rec.type], ['Active time', fmtMinutes(rec.activeMs)], ['Paused time', fmtMinutes(rec.pausedMs)],
    ['Planned', rec.plannedMs ? fmtMinutes(rec.plannedMs) : 'Open-ended'], ['Status', rec.status === 'completed' ? 'Completed' : 'Ended early'],
  ]
  return (
    <section aria-labelledby="sum-h" className="border border-accent p-4">
      <p className="eyebrow">Session summary</p>
      <h2 id="sum-h" className="ws-title mt-1 text-3xl">{rec.status === 'completed' ? 'Well done.' : 'Session ended.'}</h2>
      {rec.intention && <p className="mt-1 text-muted">Intention: {rec.intention}</p>}
      <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line py-1"><dt className="text-muted">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>
      <label className="mt-3 block"><span className="eyebrow">Reflection (optional)</span>
        <textarea rows={2} value={state.chronos.sessions.find((s) => s.id === rec.id)?.reflection ?? ''} onChange={(e) => chronos({ t: 'reflect', id: rec.id, text: e.target.value })} className="mt-1 w-full rounded-sm border border-edge bg-surface p-2" /></label>
      <p className="mt-3 border-l-2 border-line pl-3 text-xs text-muted">Time spent is recorded as time only. It does not change curriculum coverage, evidence, proficiency or academic completion.</p>
      <div className="mt-3 flex flex-wrap gap-2">{onBreak && <Button variant="solid" onClick={onBreak}>Take a break (The Interlude)</Button>}<Button onClick={onClose}>Close summary</Button></div>
    </section>
  )
}

export const SimTag = () => <Tag>Simulated history</Tag>

/** FCP category of a session: its own, or the type of the linked learning item. */
export const fcpOf = (s: SessionRecord) => s.fcp ?? ITEMS.find((i) => i.id === s.itemId)?.type ?? null
/** Estimated effort per topic (beginner estimate of baseline minutes, demonstration factor 1.4). */
export const TOPIC_ESTIMATES = TOPICS.map((t) => ({ id: t.id, title: t.title, estimateMin: Math.round(ITEMS.filter((i) => i.topicId === t.id).reduce((s, i) => s + i.baselineMinutes, 0) * 1.4) }))
