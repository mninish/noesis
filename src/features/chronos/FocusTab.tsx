import { AnimatePresence, motion } from 'motion/react'
import { useApp, useWs } from '../../app/store'
import { ClockControls, SessionSummary, Time } from './common'
import { Button, Tag, TypeTag, cx } from '../../design-system/ui'
import { CountdownRing } from '../../viz/svg'
import { SUBJECTS, subjectTitle } from '../../fixtures/chronos'
import { ITEMS, TASKS, TOPICS, UNITS } from '../../fixtures/sample'
import { DEFAULT_FOCUS, primaryClock, type FocusConfig } from '../../app/chronosState'
import { progress as prog } from '../../domain/clock'
import { useNow } from '../../app/tick'
import { D, EASE } from '../../app/motion'
import { ACT_LABEL } from '../../viz/palette'

const sel = 'mt-1 block min-h-9 w-full rounded-sm border border-edge bg-surface px-2 text-ink'
const kinds = Array.from(new Set(TASKS.map((t) => t.kind)))

function SessionRing() {
  const { state } = useApp(), f = state.chronos.session
  const now = useNow()
  if (!f) return null   // the exiting view can render once more after the session has ended
  const dur = f.config.mode === 'stopwatch' ? null : f.config.focusMin * 60000
  const p = dur === null ? 0 : prog(f.clock, dur, now)
  return <CountdownRing progress={p} size={240} status={f.clock.status}><Time clock={f.clock} durationMs={dur} className="font-mono text-5xl tabular-nums" /><p className="mt-1 text-xs text-muted">{f.clock.status === 'paused' ? 'Paused' : dur === null ? 'Elapsed' : 'Remaining'}</p></CountdownRing>
}

function Running() {
  const { state, chronos } = useApp()
  const f = state.chronos.session, p = primaryClock(state.chronos)
  if (!f || !p) return null   // the exiting view can render once more after the session has ended
  const c = f.config
  const item = ITEMS.find((i) => i.id === c.itemId), topic = TOPICS.find((t) => t.id === c.topicId)
  const breakReady = f.phase === 'awaiting-break'
  return (
    <motion.section initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: D.focus, ease: EASE }} aria-label="Active focus session" className="mx-auto flex max-w-2xl flex-col items-center text-center">
      <p className="eyebrow">{ACT_LABEL[c.activity]} &middot; {c.mode === 'pomodoro' ? `block ${f.cycle} of ${c.cycles}` : c.mode === 'stopwatch' ? 'open-ended' : 'countdown'}</p>
      <h1 className="ws-title mt-2 text-4xl md:text-5xl">{c.intention || 'Focus session'}</h1>
      <p className="mt-2 text-muted">{[subjectTitle(c.subjectId), topic?.title, item?.title].filter(Boolean).join(' / ')}{c.fcp !== 'any' && !item ? ` / ${c.fcp}` : ''}{c.taskKind ? ` / ${c.taskKind}` : ''}</p>
      {item && <p className="mt-1"><TypeTag type={item.type} /></p>}
      <div className="my-8">{breakReady ? (
        <div role="status" className="grid h-[240px] w-[240px] place-items-center border border-practice text-center"><div><p className="ws-title text-3xl">Block complete.</p><p className="mt-1 text-muted">A break is ready when you are.</p></div></div>) : <SessionRing />}</div>
      {breakReady ? (
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="solid" onClick={() => chronos({ t: 'interludeOpen', minutes: c.breakMin, returnView: 'chronos', resumeSession: true })}>Enter The Interlude ({c.breakMin} min)</Button>
          <Button onClick={() => chronos({ t: 'focus', op: 'skipBreak', now: Date.now() })}>{f.cycle >= c.cycles ? 'Finish without a break' : 'Skip break, next block'}</Button>
          <Button variant="quiet" onClick={() => chronos({ t: 'focus', op: 'end', now: Date.now() })}>End session</Button>
        </div>
      ) : (<>
        <ClockControls p={p} />
        {c.mode === 'countdown' || c.mode === 'pomodoro' ? <Button variant="quiet" className="mt-2 text-xs" onClick={() => chronos({ t: 'focus', op: 'blockDone', now: Date.now() })}>Finish this block now</Button> : null}
      </>)}
      <p className="mt-8 max-w-md text-xs text-muted">Press <kbd className="font-mono">Esc</kbd> to leave focus mode; the session keeps running and stays in the toolbar timer. Time spent never changes mastery.</p>
    </motion.section>
  )
}

function Setup() {
  const { state, chronos, goChronos } = useApp()
  const [cfg, setCfg] = useWs<FocusConfig>('focus.cfg', DEFAULT_FOCUS)
  const set = (patch: Partial<FocusConfig>) => setCfg({ ...cfg, ...patch })
  const s101 = cfg.subjectId === 'sample-s101'
  const topics = TOPICS.filter((t) => !cfg.unitId || t.unitId === cfg.unitId), items = ITEMS.filter((i) => (!cfg.topicId || i.topicId === cfg.topicId) && (cfg.fcp === 'any' || i.type === cfg.fcp))
  const summary = state.chronos.summary && state.chronos.summary.type !== 'stopwatch' && state.chronos.summary.type !== 'break' ? state.chronos.summary : null
  const start = () => chronos({ t: 'focusStart', config: cfg, now: Date.now() })
  return (
    <div className="grid ws-gap lg:grid-cols-[minmax(0,1fr)_18rem]">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); start() }} aria-label="Configure a focus session">
        {summary && <SessionSummary rec={summary} onClose={() => chronos({ t: 'summaryClose' })} onBreak={() => chronos({ t: 'interludeOpen', minutes: cfg.breakMin || 5, returnView: 'chronos', resumeSession: false })} />}
        <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="eyebrow mb-1">What are you focusing on?</legend>
          <label className="text-xs text-muted">Subject<select className={sel} value={cfg.subjectId} onChange={(e) => set({ subjectId: e.target.value, unitId: '', topicId: '', itemId: '' })}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
          <label className="text-xs text-muted">Activity<select className={sel} value={cfg.activity} onChange={(e) => set({ activity: e.target.value as FocusConfig['activity'], taskKind: '' })}>{(['study', 'academic', 'revision'] as const).map((a) => <option key={a} value={a}>{ACT_LABEL[a]}</option>)}</select></label>
          <label className="text-xs text-muted">Unit<select className={sel} disabled={!s101} value={cfg.unitId} onChange={(e) => set({ unitId: e.target.value, topicId: '', itemId: '' })}><option value="">Any unit</option>{UNITS.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>
          <label className="text-xs text-muted">Topic<select className={sel} disabled={!s101} value={cfg.topicId} onChange={(e) => set({ topicId: e.target.value, itemId: '' })}><option value="">Any topic</option>{topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
          <label className="text-xs text-muted">FCP category<select className={sel} value={cfg.fcp} onChange={(e) => set({ fcp: e.target.value as FocusConfig['fcp'], itemId: '' })}><option value="any">Any</option><option value="fact">Fact</option><option value="concept">Concept</option><option value="practice">Practice</option></select></label>
          <label className="text-xs text-muted">Learning item<select className={sel} disabled={!s101} value={cfg.itemId} onChange={(e) => set({ itemId: e.target.value })}><option value="">None</option>{items.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</select></label>
          {cfg.activity === 'academic' && <label className="text-xs text-muted">Academic work category<select className={sel} value={cfg.taskKind} onChange={(e) => set({ taskKind: e.target.value })}><option value="">Any</option>{kinds.map((k) => <option key={k}>{k}</option>)}</select></label>}
          {!s101 && <p className="text-xs text-muted sm:col-span-2">This fictional subject has no unit, topic or item structure in the sample data.</p>}
        </fieldset>
        <fieldset><legend className="eyebrow">Session style</legend>
          <div className="mt-1 flex flex-wrap gap-2">{([['countdown', 'Countdown'], ['stopwatch', 'Open-ended stopwatch'], ['pomodoro', 'Pomodoro-style']] as const).map(([v, l]) => (
            <label key={v} className={cx('flex min-h-9 cursor-pointer items-center gap-2 border px-3 has-[:checked]:border-accent', 'border-line')}><input type="radio" name="mode" checked={cfg.mode === v} onChange={() => set({ mode: v, cycles: v === 'pomodoro' ? Math.max(2, cfg.cycles) : 1 })} className="accent-[#c5af89]" />{l}</label>))}</div>
          {cfg.mode !== 'stopwatch' && (
            <div className="mt-3 flex flex-wrap gap-3">
              <label className="text-xs text-muted">Focus (minutes)<input type="number" min={1} max={240} value={cfg.focusMin} onChange={(e) => set({ focusMin: Math.max(1, Number(e.target.value)) })} className="mt-1 block min-h-9 w-24 rounded-sm border border-edge bg-surface px-2 font-mono text-ink" /></label>
              <label className="text-xs text-muted">Break (minutes, 0 = none)<input type="number" min={0} max={60} value={cfg.breakMin} onChange={(e) => set({ breakMin: Math.max(0, Number(e.target.value)) })} className="mt-1 block min-h-9 w-24 rounded-sm border border-edge bg-surface px-2 font-mono text-ink" /></label>
              {cfg.mode === 'pomodoro' && <label className="text-xs text-muted">Blocks<input type="number" min={1} max={8} value={cfg.cycles} onChange={(e) => set({ cycles: Math.min(8, Math.max(1, Number(e.target.value))) })} className="mt-1 block min-h-9 w-20 rounded-sm border border-edge bg-surface px-2 font-mono text-ink" /></label>}
            </div>)}
        </fieldset>
        <label className="block text-xs text-muted">Session intention (optional)<input className={sel} value={cfg.intention} onChange={(e) => set({ intention: e.target.value })} placeholder="For example: finish the validation exercise" /></label>
        <div className="flex flex-wrap items-center gap-3"><Button type="submit" variant="solid">Begin focus session</Button><span className="text-xs text-muted">Starts distraction-free focus mode.</span></div>
      </form>
      <aside aria-labelledby="fs-note" className="space-y-3 border-t border-line pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        <h2 id="fs-note" className="eyebrow">How focus sessions work</h2>
        <ul className="list-disc space-y-1.5 pl-4 text-muted"><li>Time is tracked as time. Mastery, coverage and academic completion are never changed by it.</li><li>Pause and resume freely; paused time is kept separately.</li><li>Pomodoro-style: several blocks with an optional break between them.</li><li>Sessions are saved to Session History for this tab only.</li></ul>
        <Button variant="quiet" className="px-0 text-xs" onClick={() => goChronos('history')}>Open Session History</Button>
        <Tag>Prototype: lost on reload</Tag>
      </aside>
    </div>
  )
}

export function FocusTab() {
  const { state } = useApp()
  return <AnimatePresence mode="wait" initial={false}><motion.div key={state.chronos.session ? 'run' : 'setup'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: D.hover } }} transition={{ duration: D.card }}>{state.chronos.session ? <Running /> : <Setup />}</motion.div></AnimatePresence>
}
