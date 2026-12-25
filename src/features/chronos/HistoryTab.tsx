import { useApp, useWs } from '../../app/store'
import { TOPIC_ESTIMATES, fcpOf, useChronosData } from './common'
import { Button, Tag, TypeTag } from '../../design-system/ui'
import { HBars } from '../../viz/svg'
import { DailyArea, DonutChart, EstActual, WeeklyStack } from '../../viz/charts'
import { dailyTotals, estimatedVsActual, filterSessions, studyVsAcademic, studyVsRest, sumBy, weeklyTotals, mins } from '../../domain/analytics'
import { addDays, dayKey, hhmm, shortDay } from '../../domain/time'
import { fmtMinutes } from '../../domain/clock'
import { SIM_LABEL, SUBJECTS, subjectTitle } from '../../fixtures/chronos'
import { ACT, ACT_LABEL, FCP_COLOR } from '../../viz/palette'
import { ITEMS, TOPICS } from '../../fixtures/sample'

const sel = 'mt-1 block min-h-9 rounded-sm border border-edge bg-surface px-2 text-ink'

export function HistoryTab() {
  const { state, chronos } = useApp()
  const { sessions, today } = useChronosData()
  const [range, setRange] = useWs('hist.range', '30'), [subject, setSubject] = useWs('hist.subject', 'all'), [type, setType] = useWs('hist.type', 'all'), [activity, setActivity] = useWs('hist.activity', 'all')
  const [limit, setLimit] = useWs('hist.limit', 15)
  const days = range === 'all' ? 84 : Number(range), from = addDays(today, -(days - 1))
  const list = filterSessions(sessions, { from, to: today, subject, type, activity }).sort((a, b) => b.start - a.start)
  const filtered = subject !== 'all' || type !== 'all' || activity !== 'all' || range !== '30'
  const weeks = weeklyTotals(list, addDays(today, -(Math.max(days, 14) - 1)), today)
  const fcp = (['fact', 'concept', 'practice'] as const).map((k) => ({ name: k[0].toUpperCase() + k.slice(1), value: list.filter((s) => s.activity !== 'rest' && fcpOf(s) === k).reduce((t, s) => t + mins(s.activeMs), 0), color: FCP_COLOR[k] }))
  const unclassified = list.filter((s) => s.activity !== 'rest' && fcpOf(s) === null).reduce((t, s) => t + mins(s.activeMs), 0)
  const sa = studyVsAcademic(list), sr = studyVsRest(list)
  const total = list.filter((s) => s.activity !== 'rest').reduce((t, s) => t + mins(s.activeMs), 0)
  const selected = sessions.find((s) => s.id === state.chronos.selectedSessionId)
  return (
    <div className="space-y-[var(--gap)]">
      <p className="text-xs text-academic">{SIM_LABEL}. Sessions recorded in this tab are marked "this tab".</p>
      <div role="group" aria-label="Session filters" className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-muted">Date range<select className={sel} value={range} onChange={(e) => setRange(e.target.value)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="84">Last 12 weeks</option><option value="all">All history</option></select></label>
        <label className="text-xs text-muted">Subject<select className={sel} value={subject} onChange={(e) => setSubject(e.target.value)}><option value="all">All subjects</option>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
        <label className="text-xs text-muted">Session type<select className={sel} value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option><option value="countdown">Countdown</option><option value="stopwatch">Stopwatch</option><option value="pomodoro">Pomodoro</option><option value="break">Break</option></select></label>
        <label className="text-xs text-muted">Activity<select className={sel} value={activity} onChange={(e) => setActivity(e.target.value)}><option value="all">All activities</option>{(Object.keys(ACT_LABEL) as (keyof typeof ACT_LABEL)[]).map((a) => <option key={a} value={a}>{ACT_LABEL[a]}</option>)}</select></label>
        <Button variant="quiet" className="min-h-9 px-2 text-xs" disabled={!filtered} onClick={() => { setRange('30'); setSubject('all'); setType('all'); setActivity('all') }}>Clear filters</Button>
        <p role="status" className="text-xs text-muted">{list.length} sessions, {fmtMinutes(total * 60000)} of study and academic work</p>
      </div>

      <div className="grid ws-gap xl:grid-cols-2">
        <DailyArea id="h-daily" data={dailyTotals(list, from, today)} title="Daily study time" />
        <WeeklyStack id="h-weekly" data={weeks} title="Weekly study time" />
        <section aria-labelledby="h-subj"><h2 id="h-subj" className="eyebrow">Time by subject <Tag>Simulated</Tag></h2><div className="mt-2"><HBars rows={sumBy(list, (s) => subjectTitle(s.subjectId)).map((r) => ({ label: r.name, value: r.minutes }))} /></div></section>
        <DonutChart id="h-fcp" title="Time by FCP category (minutes)" parts={[...fcp, { name: 'Not classified', value: unclassified, color: '#a9a093' }]} />
        <DonutChart id="h-sa" title="Self-study versus academic work (minutes)" parts={[{ name: 'Self-study and revision', value: sa.selfStudy, color: ACT.study }, { name: 'Academic work', value: sa.academic, color: ACT.academic }]} />
        <DonutChart id="h-sr" title="Study versus rest (minutes)" parts={[{ name: 'Study and academic', value: sr.study, color: ACT.study }, { name: 'Rest', value: sr.rest, color: ACT.rest }]} />
        <div className="xl:col-span-2"><EstActual id="h-ea" data={estimatedVsActual(list, TOPIC_ESTIMATES)} /></div>
      </div>

      <section aria-labelledby="tbl-h"><h2 id="tbl-h" className="eyebrow">Sessions</h2>
        {list.length === 0 ? <p className="mt-2 border border-dashed border-line p-4 text-muted">No sessions match these filters.</p> : (<>
          <div className="overflow-x-auto"><table className="mt-1 w-full min-w-[44rem] text-left"><caption className="sr-only">Study sessions. Select a session id to inspect it.</caption>
            <thead className="text-xs text-muted"><tr>{['Session', 'Date', 'Subject', 'Topic / item', 'Activity', 'FCP', 'Type', 'Active', 'Paused', 'Status'].map((h) => <th key={h} scope="col" className="py-1 pr-3 font-normal">{h}</th>)}</tr></thead>
            <tbody>{list.slice(0, limit).map((s) => { const it = ITEMS.find((i) => i.id === s.itemId), tp = TOPICS.find((t) => t.id === s.topicId), f = fcpOf(s); return (
              <tr key={s.id} className={`border-t border-line ${state.chronos.selectedSessionId === s.id ? 'bg-surface' : ''}`}>
                <td className="ws-row pr-3"><button type="button" aria-pressed={state.chronos.selectedSessionId === s.id} onClick={() => chronos({ t: 'selectSession', id: state.chronos.selectedSessionId === s.id ? null : s.id })} className="font-mono underline-offset-4 hover:underline">{s.id}</button>{!s.simulated && <span className="ml-1 text-[11px] text-practice">this tab</span>}</td>
                <td className="pr-3 font-mono text-xs">{shortDay(dayKey(s.start))} {hhmm(s.start)}</td><td className="pr-3">{subjectTitle(s.subjectId)}</td><td className="max-w-[12rem] truncate pr-3 text-muted">{it?.title ?? tp?.title ?? '-'}</td>
                <td className="pr-3">{ACT_LABEL[s.activity]}</td><td className="pr-3">{f ? <TypeTag type={f} /> : <span className="text-muted">-</span>}</td><td className="pr-3">{s.type}</td>
                <td className="pr-3 font-mono">{Math.round(mins(s.activeMs))}m</td><td className="pr-3 font-mono text-muted">{Math.round(mins(s.pausedMs))}m</td><td className="text-muted">{s.status === 'completed' ? 'Completed' : 'Ended early'}</td></tr>) })}</tbody></table></div>
          {list.length > limit && <Button className="mt-2" onClick={() => setLimit(limit + 25)}>Show more ({list.length - limit} remaining)</Button>}</>)}
        {selected && <p className="mt-2 text-xs text-muted">Details for {selected.id} are in the inspector.</p>}
      </section>
    </div>
  )
}
