import { useApp, useWs } from '../app/store'
import { useMetrics } from '../app/useMetrics'
import { Button, Metric, Segmented, Tag, cx } from '../design-system/ui'
import { DEMO_TODAY } from '../fixtures/sample'
import { SUBM, WORK } from '../domain/labels'
import { daysUntil } from '../domain/metrics'
import type { AcademicTask, WorkStatus } from '../domain/types'

type Sort = 'asc' | 'desc'

function when(t: AcademicTask) {
  if (!t.deadline) return 'Not set'
  const d = daysUntil(t.deadline, DEMO_TODAY)
  return `${t.deadline} (${d < 0 ? 'overdue' : d === 0 ? 'today' : `in ${d} d`})`
}

export function Academic() {
  const { state, dispatch } = useApp()
  const m = useMetrics()
  const quiet = state.chronos.prefs.quiet
  const [mode, setMode] = useWs<'table' | 'board'>('ac.mode', 'table')
  const [kind, setKind] = useWs('ac.kind', 'all')
  const [work, setWork] = useWs('ac.work', 'all')
  const [sort, setSort] = useWs<Sort>('ac.sort', 'asc')
  const kinds = Array.from(new Set(state.tasks.map((t) => t.kind)))
  // Both views read the SAME records in state.tasks; filtering and sorting never copy them.
  const rows = state.tasks
    .filter((t) => (kind === 'all' || t.kind === kind) && (work === 'all' || t.work === work))
    .sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999') * (sort === 'asc' ? 1 : -1))
  const select = (id: string) => dispatch({ t: 'selectTask', id: state.taskId === id ? null : id })
  const sel = 'min-h-9 rounded-sm border border-edge bg-surface px-2'
  const rowBtn = (t: AcademicTask) => (
    <button type="button" aria-pressed={state.taskId === t.id} onClick={() => select(t.id)} className="text-left font-medium underline-offset-4 hover:underline">{t.title}</button>
  )
  return (
    <div className="space-y-[var(--gap)]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow text-academic">Academic management</p><h1 className="ws-title mt-1 text-3xl">Coursework</h1>
          <p className="mt-1 max-w-xl text-muted">Writing, finishing, submitting and being checked are separate steps. Marks are not tracked in this prototype.</p></div>
        {quiet ? <p className="max-w-xs text-xs text-muted">Quiet mode is on: progress metrics are hidden.</p> : <div className="flex gap-6">
          <Metric tone="academic" label="Work completed" value={m.acad.pct} testId="academic-completion-2" detail={`Weighted by ${m.acad.weighting === 'effort' ? 'estimated effort' : 'equal weights'}`} />
          <div><p className="eyebrow">Submitted or checked</p><p className="mt-1 font-mono text-xl">{m.subm.submitted}/{m.subm.total}</p></div>
          <div><p className="eyebrow">Self-study coverage</p><p className="mt-1 font-mono text-xl" data-testid="coverage-2">{Math.round(m.cover.pct ?? 0)}%</p><p className="mt-1 text-xs text-muted">Unchanged by coursework</p></div>
        </div>}
      </header>

      <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Task views and filters">
        <Segmented label="View" value={mode} onChange={setMode} options={[['table', 'Table'], ['board', 'Board']]} />
        <label className="text-xs text-muted">Category <select className={cx(sel, 'ml-1 text-ink')} value={kind} onChange={(e) => setKind(e.target.value)}><option value="all">All</option>{kinds.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label className="text-xs text-muted">Status filter <select className={cx(sel, 'ml-1 text-ink')} value={work} onChange={(e) => setWork(e.target.value)}><option value="all">All</option>{Object.entries(WORK).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <Button variant="quiet" className="min-h-9 px-2 text-xs" onClick={() => { setKind('all'); setWork('all') }} disabled={kind === 'all' && work === 'all'}>Clear filters</Button>
        <p role="status" className="text-xs text-muted">{rows.length} of {state.tasks.length} tasks shown</p>
      </div>

      {rows.length === 0 ? (
        <div className="border-t border-line pt-6"><p className="ws-title text-2xl">No tasks match these filters.</p><Button className="mt-3" onClick={() => { setKind('all'); setWork('all') }}>Clear filters</Button></div>
      ) : mode === 'table' ? (
        <table className="w-full text-left">
          <caption className="sr-only">Coursework tasks. Select a task title to open its details in the inspector.</caption>
          <thead className="text-xs text-muted"><tr>
            <th scope="col" className="py-1.5 font-normal">Task</th><th scope="col" className="font-normal">Category</th>
            <th scope="col" aria-sort={sort === 'asc' ? 'ascending' : 'descending'} className="font-normal"><button type="button" onClick={() => setSort(sort === 'asc' ? 'desc' : 'asc')} className="hover:text-ink">Deadline {sort === 'asc' ? '(earliest first)' : '(latest first)'}</button></th>
            <th scope="col" className="font-normal">Work</th><th scope="col" className="font-normal">Submission</th><th scope="col" className="text-right font-normal">Estimate</th></tr></thead>
          <tbody>{rows.map((t) => (
            <tr key={t.id} className={cx('border-t border-line', state.taskId === t.id && 'bg-surface')}>
              <td className="ws-row pr-3">{rowBtn(t)}</td><td className="pr-3"><Tag tone="academic">{t.kind}</Tag></td><td className="pr-3 font-mono text-xs">{when(t)}</td>
              <td className="pr-3">{WORK[t.work]}</td><td className="pr-3 text-muted">{SUBM[t.submission]}</td><td className="text-right font-mono text-muted">{t.estimateMinutes ? `${t.estimateMinutes} min` : 'n/a'}</td></tr>))}</tbody>
        </table>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(WORK) as WorkStatus[]).map((w) => {
            const col = rows.filter((t) => t.work === w)
            return (
              <section key={w} aria-label={`${WORK[w]}, ${col.length} tasks`} className="border-t border-line pt-2">
                <h2 className="eyebrow flex justify-between"><span>{WORK[w]}</span><span className="font-mono">{col.length}</span></h2>
                <ul className="mt-2 space-y-2">
                  {col.map((t) => (
                    <li key={t.id}><button type="button" aria-pressed={state.taskId === t.id} onClick={() => select(t.id)} className={cx('w-full border p-2.5 text-left transition-colors duration-[120ms] hover:border-accent', state.taskId === t.id ? 'border-accent bg-surface' : 'border-line')}>
                      <span className="block font-medium">{t.title}</span><span className="mt-1 block text-xs text-muted">{t.kind} &middot; {t.deadline ?? 'no deadline'} &middot; {SUBM[t.submission]}</span></button></li>))}
                  {col.length === 0 && <li className="text-xs text-muted">Empty</li>}
                </ul>
              </section>)
          })}
        </div>)}
      <p className="text-xs text-muted">Change a task&apos;s statuses in the inspector. Board and table show the same records; the board has no drag and drop in this prototype.</p>
    </div>
  )
}
