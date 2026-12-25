import { useApp, useWs } from '../../app/store'
import { useChronosData } from './common'
import { Button, Tag } from '../../design-system/ui'
import { DayTimeline, Heatmap } from '../../viz/svg'
import { HBars } from '../../viz/svg'
import { StudyBreakStack, WeekdayBars } from '../../viz/charts'
import { consistency, dailyTotals, filterSessions, sumBy, weekdayPattern, mins } from '../../domain/analytics'
import { addDays, dayKey, longDay, weekStart } from '../../domain/time'
import { SIM_LABEL, subjectTitle } from '../../fixtures/chronos'

export function RhythmTab() {
  const { state, chronos } = useApp()
  const { sessions, today, plannedRest } = useChronosData()
  const [sel, setSel] = useWs<string | null>('rhythm.sel', null)
  const weeks = 12, from = addDays(weekStart(today), -7 * (weeks - 1))
  const daily = dailyTotals(sessions, from, today), rest = new Set(plannedRest)
  const heat = daily.map((d) => ({ day: d.day, minutes: d.total, sessions: d.sessions, rest: rest.has(d.day) }))
  const inRange = filterSessions(sessions, { from, to: today })
  const c = consistency(sessions, plannedRest, today)
  const showStreak = state.chronos.prefs.showStreak
  const studied = daily.filter((d) => d.total >= 10).length
  const sessionCount = inRange.filter((s) => s.activity !== 'rest').length
  const hours = inRange.filter((s) => s.activity !== 'rest').reduce((t, s) => t + mins(s.activeMs), 0) / 60
  const day = sel ?? today
  const daySessions = sessions.filter((s) => dayKey(s.start) === day)
  const stat = (k: string, v: string) => <div><dt className="eyebrow">{k}</dt><dd className="mt-1 font-mono text-xl">{v}</dd></div>
  return (
    <div className="space-y-[var(--gap)]">
      <p className="text-xs text-academic">{SIM_LABEL}</p>
      <div className="grid ws-gap xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="hm-h" className="min-w-0 overflow-x-auto">
          <h2 id="hm-h" className="eyebrow">Study activity, last {weeks} weeks</h2>
          <div className="mt-3"><Heatmap days={heat} selected={sel} onSelect={setSel} weeks={weeks} /></div>
          <div className="mt-4 border-t border-line pt-3" aria-live="polite">
            <p className="font-medium">{longDay(day)}{rest.has(day) && <span className="ml-2"><Tag>Planned rest day</Tag></span>}</p>
            <p className="text-muted">{Math.round(daily.find((d) => d.day === day)?.total ?? 0)} min of study and academic work, {daySessions.filter((s) => s.activity !== 'rest').length} sessions.</p>
            <Button className="mt-2 min-h-9" aria-pressed={rest.has(day)} onClick={() => chronos({ t: 'restDay', day })}>{rest.has(day) ? 'Unmark planned rest day' : 'Mark as planned rest day'}</Button>
            <div className="mt-3"><DayTimeline day={day} sessions={daySessions} /></div>
          </div>
        </section>
        <aside aria-label="Consistency and totals" className="space-y-4 border-t border-line pt-3 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
          <section aria-labelledby="st-h"><div className="flex items-baseline justify-between"><h2 id="st-h" className="eyebrow">Consistency (optional)</h2>
            <button type="button" className="text-xs text-muted hover:text-ink" aria-pressed={showStreak} onClick={() => chronos({ t: 'prefs', patch: { showStreak: !showStreak } })}>{showStreak ? 'Hide' : 'Show'}</button></div>
            {showStreak ? (<><p className="mt-2 font-display text-4xl">{c.run} <span className="text-lg text-muted">study {c.run === 1 ? 'day' : 'days'}</span></p>
              <p className="mt-1 text-muted">in a row, bridged by {c.bridged} planned rest {c.bridged === 1 ? 'day' : 'days'}.</p>
              <p className="mt-2 text-xs text-muted">Planned rest days never break it, and today is never counted against you. It is yours alone: nothing is compared, scored or announced.</p></>) : <p className="mt-2 text-muted">Hidden. Nothing is lost by hiding it.</p>}
          </section>
          <dl className="grid grid-cols-2 gap-3 border-t border-line pt-3">{stat('Days studied', `${studied}`)}{stat('Sessions', `${sessionCount}`)}{stat('Active hours', hours.toFixed(1))}{stat('Planned rest days', `${daily.filter((d) => rest.has(d.day)).length}`)}</dl>
        </aside>
      </div>
      <div className="grid ws-gap lg:grid-cols-2">
        <WeekdayBars id="wd" data={weekdayPattern(sessions, from, today)} />
        <StudyBreakStack id="sb" data={dailyTotals(sessions, addDays(today, -13), today)} />
      </div>
      <section aria-labelledby="sa-h"><h2 id="sa-h" className="eyebrow">Subject-wise activity, last {weeks} weeks <Tag>Simulated</Tag></h2>
        <div className="mt-2 max-w-xl"><HBars rows={sumBy(inRange, (s) => subjectTitle(s.subjectId)).map((r) => ({ label: r.name, value: r.minutes }))} /></div></section>
    </div>
  )
}
