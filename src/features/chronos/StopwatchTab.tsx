import { useApp } from '../../app/store'
import { SessionSummary } from './common'
import { Button } from '../../design-system/ui'
import { SUBJECTS } from '../../fixtures/chronos'
import { ITEMS } from '../../fixtures/sample'
import { elapsedMs, fmtClock, fmtLap } from '../../domain/clock'
import { useNow } from '../../app/tick'

function Big() {
  const { state } = useApp()
  const c = state.chronos.stopwatch.clock
  const now = useNow()
  const ms = elapsedMs(c, now)
  return <p role="timer" aria-live="off" className="font-mono text-6xl tabular-nums md:text-8xl">{fmtClock(ms)}<span className="text-3xl text-muted md:text-5xl">.{Math.floor((ms % 1000) / 100)}</span></p>
}

export function StopwatchTab() {
  const { state, chronos, goChronos } = useApp()
  const sw = state.chronos.stopwatch, c = sw.clock
  const act = (op: 'start' | 'pause' | 'resume' | 'reset' | 'lap' | 'end') => chronos({ t: 'sw', op, now: Date.now() })
  const sum = state.chronos.summary?.type === 'stopwatch' ? state.chronos.summary : null
  const field = 'mt-1 block min-h-9 w-full rounded-sm border border-edge bg-surface px-2 text-ink'
  return (
    <div className="grid ws-gap lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label="Stopwatch" className="min-w-0">
        <p className="eyebrow">Stopwatch &middot; {c.status === 'running' ? 'running' : c.status === 'paused' ? 'paused' : 'ready'}</p>
        <div className="mt-2"><Big /></div>
        <div className="mt-4 flex flex-wrap gap-2">
          {c.status === 'idle' && <Button variant="solid" onClick={() => act('start')}>Start</Button>}
          {c.status === 'running' && <><Button onClick={() => act('pause')}>Pause</Button><Button onClick={() => act('lap')}>Lap</Button></>}
          {c.status === 'paused' && <Button variant="solid" onClick={() => act('resume')}>Resume</Button>}
          {c.status !== 'idle' && <><Button onClick={() => act('reset')}>Reset</Button><Button onClick={() => act('end')}>End and save session</Button></>}
        </div>
        <p className="mt-2 text-xs text-muted">Reset discards the run. End and save session records it in Session History as time only.</p>
        <h2 className="eyebrow mt-6">Laps</h2>
        {sw.laps.length === 0 ? <p className="mt-2 text-muted">No laps yet. Press Lap while running.</p> : (
          <table className="mt-1 w-full text-left"><caption className="sr-only">Lap times</caption>
            <thead className="text-xs text-muted"><tr><th scope="col" className="py-1 font-normal">Lap</th><th scope="col" className="font-normal">Split</th><th scope="col" className="font-normal">Total</th></tr></thead>
            <tbody>{[...sw.laps].reverse().map((l) => <tr key={l.n} className="border-t border-line"><td className="ws-row font-mono">{l.n}</td><td className="font-mono">{fmtLap(l.splitMs)}</td><td className="font-mono text-muted">{fmtLap(l.totalMs)}</td></tr>)}</tbody></table>)}
        {sum && <div className="mt-6"><SessionSummary rec={sum} onClose={() => chronos({ t: 'summaryClose' })} onBreak={() => chronos({ t: 'interludeOpen', minutes: 5, returnView: 'chronos', resumeSession: false })} /></div>}
      </section>
      <aside aria-labelledby="sw-link" className="space-y-3 border-t border-line pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        <h2 id="sw-link" className="eyebrow">Associate with (optional)</h2>
        <label className="block text-xs text-muted">Label<input className={field} value={sw.label} onChange={(e) => chronos({ t: 'swSet', patch: { label: e.target.value } })} placeholder="What are you working on?" /></label>
        <label className="block text-xs text-muted">Subject<select className={field} value={sw.subjectId} onChange={(e) => chronos({ t: 'swSet', patch: { subjectId: e.target.value, itemId: '' } })}><option value="">None</option>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
        <label className="block text-xs text-muted">Learning item<select className={field} disabled={sw.subjectId !== 'sample-s101'} value={sw.itemId} onChange={(e) => chronos({ t: 'swSet', patch: { itemId: e.target.value } })}><option value="">None</option>{ITEMS.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</select></label>
        <p className="text-xs text-muted">{sw.subjectId && sw.subjectId !== 'sample-s101' ? 'This fictional subject has no unit or item structure in the sample data.' : 'Time is recorded against the subject or item you choose. It never changes proficiency.'}</p>
        <Button variant="quiet" className="px-0 text-xs" onClick={() => goChronos('focus')}>Need a plan with a goal? Try a focus session</Button>
      </aside>
    </div>
  )
}
