import { useApp, topicOf } from '../app/store'
import { useMetrics } from '../app/useMetrics'
import { Button, Metric, Tag, TypeTag, cx } from '../design-system/ui'
import { CARDS, DEMO_TODAY, ITEMS, SUBJECT } from '../fixtures/sample'
import { daysUntil } from '../domain/metrics'
import { recallQueue } from '../lib/recall'
import type { ItemType } from '../domain/types'
import { Donut, HBars, Sparkline } from '../viz/svg'
import { dailyTotals, studyVsRest, sumBy } from '../domain/analytics'
import { addDays } from '../domain/time'
import { SIM_LABEL, subjectTitle } from '../fixtures/chronos'
import { ACT } from '../viz/palette'
import { useChronosData } from './chronos/common'

const TONE: Record<ItemType, string> = { fact: 'bg-facts', concept: 'bg-concepts', practice: 'bg-practice' }

/** Detail line for a proficiency metric: assessed evidence, self-reported evidence, or nothing yet. Never zero. */
function profDetail(p: { nAssessed: number; nSelf: number; selfReported: number | null; total: number }) {
  if (p.nAssessed) return `${p.nAssessed} of ${p.total} items assessed`
  if (p.selfReported !== null) return `Self-reported ${Math.round(p.selfReported)}% (${p.nSelf} item${p.nSelf > 1 ? 's' : ''}), not assessed`
  return 'No evidence yet'
}

export function Overview() {
  const { state, go, dispatch } = useApp()
  const m = useMetrics()
  const quiet = state.chronos.prefs.quiet
  const { sessions, today } = useChronosData()
  const d14 = dailyTotals(sessions, addDays(today, -13), today)
  const recent = sessions.filter((x) => x.start >= new Date(addDays(today, -29)).getTime())
  const sr = studyVsRest(recent)
  const next = ITEMS.find((i) => state.learning[i.id].status !== 'studied') ?? ITEMS[0]
  const due = state.tasks.filter((t) => t.work !== 'work_completed' && t.deadline).sort((a, b) => a.deadline!.localeCompare(b.deadline!))
  const queue = recallQueue(state)
  const totalMin = m.fcp.reduce((s, x) => s + x.minutes, 0)
  const plan = [
    { label: `Recall pass: ${queue.length} sample cards`, min: 10, to: () => go('recall') },
    { label: next.title, min: Math.round(next.baselineMinutes * 1.4), to: () => go('learn', next.id) },
    { label: due[0] ? `Academic: ${due[0].title}` : 'No academic work due', min: 25, to: () => { if (due[0]) dispatch({ t: 'selectTask', id: due[0].id }); go('academic') } },
  ]
  const panel = 'border-t border-line pt-3'
  return (
    <div className="grid ws-gap xl:grid-cols-12">
      <header className="flex flex-wrap items-end justify-between gap-3 xl:col-span-12">
        <div>
          <p className="eyebrow">Command center &middot; {SUBJECT.code} &middot; fictional</p>
          <h1 className="ws-title mt-1 text-3xl">{state.profile.name ? `Welcome back, ${state.profile.name}.` : 'Welcome back.'}</h1>
          <p className="mt-1 text-muted">{SUBJECT.title}. {m.cover.studied} of {m.cover.total} items studied; about {m.remaining} min remain (beginner estimate).</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block"><p className="eyebrow">Resume study</p><p className="flex items-center justify-end gap-2"><TypeTag type={next.type} />{next.title}</p></div>
          <Button variant="solid" onClick={() => go('learn', next.id)}>Continue</Button>
        </div>
      </header>

      {quiet && <section aria-labelledby="qm" className={cx(panel, 'xl:col-span-12')}><h2 id="qm" className="eyebrow">Quiet mode</h2><p className="mt-2 max-w-xl text-muted">Academic and proficiency metrics are hidden for now. Rest is part of the work. Turn quiet mode off from the command palette or in Chronos, The Interlude.</p></section>}
      {!quiet && <>
      <section aria-labelledby="ss" className={cx(panel, 'xl:col-span-8')}>
        <h2 id="ss" className="eyebrow text-facts">Self-study</h2>
        <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-3">
          <Metric label="Curriculum coverage" value={m.cover.pct} testId="coverage" detail={`${m.cover.studied} of ${m.cover.total} items studied`} />
          <Metric label="Fact retention" value={m.facts.pct} testId="retention" detail={`${m.facts.assessed} of ${m.facts.total} facts assessed`} />
          <Metric label="Concept understanding" value={m.concepts.assessed} testId="concepts" detail={profDetail(m.concepts)} />
          <Metric label="Practical proficiency" value={m.practical.assessed} testId="practical" detail={profDetail(m.practical)} />
          <Metric label="Evidence coverage" value={m.evid.pct} testId="evidence" detail={`${m.evid.withEvidence} of ${m.evid.total} items have any evidence`} />
          <Metric label="Remaining study effort" value={m.remaining} suffix=" min" detail="Beginner estimate (demo factor 1.4)" testId="remaining" />
        </div>
      </section>

      <section aria-labelledby="aw" className={cx(panel, 'border-academic/60 xl:col-span-4')}>
        <h2 id="aw" className="eyebrow text-academic">Academic work</h2>
        <div className="mt-3 space-y-4">
          <Metric tone="academic" label="Work completed" value={m.acad.pct} testId="academic-completion" detail={`Weighted by ${m.acad.weighting === 'effort' ? 'estimated effort' : 'equal weights (some estimates missing)'}`} />
          <p>Submitted or checked: <span className="font-mono">{m.subm.submitted}/{m.subm.total}</span></p>
          <p className="text-xs text-muted">Independent of self-study: finishing coursework never moves the numbers on the left.</p>
        </div>
      </section>

      </>}
      <section aria-labelledby="fcp" className={cx(panel, 'xl:col-span-5')}>
        <div className="flex items-baseline justify-between"><h2 id="fcp" className="eyebrow">FCP distribution (baseline effort)</h2></div>
        <div aria-hidden className="mt-3 flex h-3 overflow-hidden">
          {m.fcp.map((x) => <div key={x.type} className={TONE[x.type]} style={{ width: `${(x.minutes / totalMin) * 100}%` }} />)}
        </div>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">Items, studied count and baseline minutes per category</caption>
          <thead className="text-muted"><tr><th scope="col" className="py-1 font-normal">Category</th><th scope="col" className="font-normal">Items</th><th scope="col" className="font-normal">Studied</th><th scope="col" className="text-right font-normal">Minutes</th></tr></thead>
          <tbody>{m.fcp.map((x) => (
            <tr key={x.type} className="border-t border-line"><td className="ws-row"><TypeTag type={x.type} /></td><td className="font-mono">{x.total}</td><td className="font-mono">{x.studied}/{x.total}</td><td className="text-right font-mono">{x.minutes}</td></tr>))}</tbody>
        </table>
      </section>

      <section aria-labelledby="plan" className={cx(panel, 'xl:col-span-7')}>
        <div className="flex items-baseline justify-between gap-3"><h2 id="plan" className="eyebrow">Today &middot; {state.profile.minutes} min available</h2><Tag>Simulated plan</Tag></div>
        <ol className="mt-2 divide-y divide-line">
          {plan.map((p, i) => (
            <li key={p.label}><button type="button" onClick={p.to} className="ws-row flex w-full items-center gap-4 text-left transition-colors duration-[120ms] hover:text-accent">
              <span className="w-5 font-mono text-muted">{i + 1}</span><span className="flex-1">{p.label}</span><span className="font-mono text-muted">{p.min} min</span></button></li>))}
        </ol>
        <p className="mt-1 text-xs text-muted">Fixed demo content. The real planner arrives in a later phase.</p>
      </section>

      <section aria-labelledby="ti" className={cx(panel, 'xl:col-span-12')}>
        <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 id="ti" className="eyebrow">Time invested</h2><Tag><span title={SIM_LABEL}>Simulated history</span></Tag></div>
        <div className="mt-3 grid gap-6 md:grid-cols-3">
          <div><p className="text-muted">Study minutes, last 14 days</p><p className="mt-1 flex items-center gap-3"><span className="font-mono text-xl">{Math.round(d14.reduce((t, d) => t + d.total, 0))} min</span><Sparkline values={d14.map((d) => d.total)} label="Study minutes per day, last 14 days" width={140} /></p><p className="mt-1 text-xs text-muted">Time is not proficiency. It never changes the numbers above.</p></div>
          <div><p className="mb-2 text-muted">By subject, last 30 days</p><HBars rows={sumBy(recent, (x) => subjectTitle(x.subjectId)).map((r) => ({ label: r.name, value: r.minutes }))} /></div>
          <div><p className="mb-2 text-muted">Study and rest, last 30 days</p><Donut size={96} parts={[{ label: 'Study and academic', value: sr.study, color: ACT.study }, { label: 'Rest', value: sr.rest, color: ACT.rest }]} /></div>
        </div>
      </section>

      <section aria-labelledby="dl" className={cx(panel, 'border-academic/60 xl:col-span-6')}>
        <div className="flex items-baseline justify-between gap-3"><h2 id="dl" className="eyebrow text-academic">Upcoming deadlines</h2><Tag>Relative to simulated 19 Dec 2026</Tag></div>
        {due.length === 0 ? <p className="mt-3 text-muted">Nothing due. All dated work is completed.</p> : (
          <ul className="mt-2 divide-y divide-line">
            {due.slice(0, 4).map((t) => { const d = daysUntil(t.deadline!, DEMO_TODAY); return (
              <li key={t.id}><button type="button" onClick={() => { dispatch({ t: 'selectTask', id: t.id }); go('academic') }} className="ws-row flex w-full items-center gap-3 text-left hover:text-accent">
                <span className="flex-1 truncate">{t.title}</span><span className="font-mono text-muted">{t.deadline}</span><span className={cx('w-20 text-right font-mono', d < 0 ? 'text-danger' : d <= 7 ? 'text-academic' : 'text-muted')}>{d < 0 ? 'overdue' : d === 0 ? 'today' : `in ${d} d`}</span></button></li>) })}
          </ul>)}
      </section>

      <section aria-labelledby="rq" className={cx(panel, 'xl:col-span-6')}>
        <div className="flex items-baseline justify-between gap-3"><h2 id="rq" className="eyebrow">Revision queue</h2><Tag>Due status simulated</Tag></div>
        {queue.length === 0 ? <p className="mt-3 text-muted">Queue clear for this pass.</p> : (
          <ul className="mt-2 divide-y divide-line">
            {queue.slice(0, 4).map((c) => (
              <li key={c.id} className="ws-row flex items-center gap-3"><span className="flex-1 truncate">{c.q}</span><span className="hidden truncate text-xs text-muted sm:inline sm:max-w-[10rem]">{topicOf(ITEMS.find((i) => i.id === c.itemId)!.topicId).title}</span></li>))}
          </ul>)}
        <Button className="mt-3 min-h-9" onClick={() => go('recall')} disabled={queue.length === 0}>Start review ({queue.length} of {CARDS.length})</Button>
      </section>
    </div>
  )
}
