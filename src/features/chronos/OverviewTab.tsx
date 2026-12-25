import { useApp } from '../../app/store'
import { useMetrics } from '../../app/useMetrics'
import { ClockControls, Time, useActive, useChronosData } from './common'
import { TOPIC_ESTIMATES } from './common'
import { Button, Tag, cx } from '../../design-system/ui'
import { Donut, HBars, Sparkline } from '../../viz/svg'
import { DailyArea, DonutChart, EstActual, RevisionLine, WeeklyStack } from '../../viz/charts'
import { dailyTotals, estimatedVsActual, sumBy, studyVsRest, weeklyTotals } from '../../domain/analytics'
import { addDays, weekStart } from '../../domain/time'
import { SIM_LABEL, subjectTitle } from '../../fixtures/chronos'
import { ACT, FCP_COLOR } from '../../viz/palette'
import { fmtMinutes } from '../../domain/clock'

function Kpi({ label, value, values, color }: { label: string; value: string; values: number[]; color?: string }) {
  return <div className="min-w-0"><p className="eyebrow">{label}</p><p className="mt-1 font-mono text-xl tabular-nums">{value}</p><div className="mt-1"><Sparkline values={values} label={`${label} trend`} color={color} /></div></div>
}

export function OverviewTab() {
  const { goChronos, chronos, state } = useApp()
  const m = useMetrics()
  const { sessions, today } = useChronosData()
  const p = useActive()
  const d14 = dailyTotals(sessions, addDays(today, -13), today), d30 = dailyTotals(sessions, addDays(today, -29), today)
  const weeks = weeklyTotals(sessions, addDays(weekStart(today), -77), today)
  const last30 = sessions.filter((s) => s.start >= new Date(addDays(today, -29)).getTime()), sr = studyVsRest(last30)
  const todayRow = d14[d14.length - 1]
  const sum = (k: 'total' | 'revision' | 'rest' | 'sessions') => d14.reduce((t, d) => t + d[k], 0)
  const fcpItems = m.fcp.map((x) => ({ label: x.type[0].toUpperCase() + x.type.slice(1), value: x.total, color: FCP_COLOR[x.type] }))
  const fcpEffort = m.fcp.map((x) => ({ label: x.type[0].toUpperCase() + x.type.slice(1), value: x.minutes, color: FCP_COLOR[x.type] }))
  return (
    <div className="space-y-[var(--gap)]">
      <p className="text-xs text-academic">{SIM_LABEL}</p>
      <div className="grid ws-gap xl:grid-cols-[20rem_minmax(0,1fr)]">
        <section aria-labelledby="now-h" className="border border-line p-3">
          <h2 id="now-h" className="eyebrow">Right now</h2>
          {p ? (<><p className="mt-2 truncate font-display text-2xl">{p.label}</p>
            <p><Time clock={p.clock} durationMs={p.durationMs} className="font-mono text-4xl tabular-nums" /> <span className="text-xs text-muted">{p.status}</span></p>
            <div className="mt-3"><ClockControls p={p} compact /></div></>) : (<>
            <p className="mt-2 text-muted">Nothing is running. Today so far: <span className="font-mono text-ink">{Math.round(todayRow.total)} min</span> of study, <span className="font-mono text-ink">{Math.round(todayRow.rest)} min</span> of rest (simulated plus this tab).</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="solid" className="min-h-9" onClick={() => goChronos('focus')}>Start a focus session</Button>
              <Button className="min-h-9" onClick={() => goChronos('timer')}>Timer</Button>
              <Button className="min-h-9" onClick={() => goChronos('stopwatch')}>Stopwatch</Button>
              <Button className="min-h-9" onClick={() => chronos({ t: 'interludeOpen', minutes: state.chronos.interlude.minutes, returnView: 'chronos', resumeSession: false })}>The Interlude</Button></div></>)}
        </section>
        <section aria-labelledby="k-h" className="border-y border-line py-3 xl:border-y-0 xl:py-0">
          <h2 id="k-h" className="eyebrow">Last 14 days <Tag>Simulated</Tag></h2>
          <div className="mt-2 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Kpi label="Study time" value={fmtMinutes(sum('total') * 60000)} values={d14.map((d) => d.total)} />
            <Kpi label="Sessions" value={`${sum('sessions')}`} values={d14.map((d) => d.sessions)} color={ACT.academic} />
            <Kpi label="Revision" value={`${Math.round(sum('revision'))} min`} values={d14.map((d) => d.revision)} color={ACT.revision} />
            <Kpi label="Rest" value={`${Math.round(sum('rest'))} min`} values={d14.map((d) => d.rest)} color={ACT.rest} />
          </div>
          <p className="mt-2 text-xs text-muted">Time is shown as time. It is not mastery, coverage or academic completion.</p>
        </section>
      </div>
      <div className="grid ws-gap xl:grid-cols-2">
        <DailyArea id="o-daily" data={d30} title="Daily study time, last 30 days" />
        <WeeklyStack id="o-weekly" data={weeks} />
        <section aria-labelledby="o-subj"><h2 id="o-subj" className="eyebrow">Subject-wise study time, last 30 days <Tag>Simulated</Tag></h2><div className="mt-2"><HBars rows={sumBy(last30, (s) => subjectTitle(s.subjectId)).map((r) => ({ label: r.name, value: r.minutes }))} /></div></section>
        <DonutChart id="o-sr" title="Study and rest, last 30 days (minutes)" parts={[{ name: 'Study and academic', value: sr.study, color: ACT.study }, { name: 'Rest', value: sr.rest, color: ACT.rest }]} />
        <section aria-labelledby="o-fcp" className={cx('min-w-0')}><h2 id="o-fcp" className="eyebrow">FCP distribution (from the sample curriculum)</h2>
          <div className="mt-2 flex flex-wrap gap-6"><div><p className="mb-1 text-xs text-muted">By learning items</p><Donut size={110} unit="items" parts={fcpItems} /></div><div><p className="mb-1 text-xs text-muted">By estimated effort</p><Donut size={110} unit="min" parts={fcpEffort} /></div></div></section>
        <RevisionLine id="o-rev" data={weeks} />
        <div className="xl:col-span-2"><EstActual id="o-ea" data={estimatedVsActual(sessions.filter((s) => s.start >= new Date(addDays(today, -83)).getTime()), TOPIC_ESTIMATES)} /></div>
      </div>
    </div>
  )
}
