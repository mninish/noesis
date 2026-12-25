import { useState } from 'react'
import { useApp } from '../../app/store'
import { Time } from './common'
import { Button, Segmented, Tag, cx } from '../../design-system/ui'
import { CountdownRing } from '../../viz/svg'
import { progress as prog, fmtMinutes, type Clock } from '../../domain/clock'
import { useNow } from '../../app/tick'
import { ACT_LABEL } from '../../viz/palette'
import type { Activity } from '../../domain/types'
import type { TimerItem } from '../../app/chronosState'

const num = 'min-h-9 w-16 rounded-sm border border-edge bg-surface px-2 font-mono'

function Ring({ t }: { t: TimerItem }) {
  const now = useNow()
  const p = t.clock.status === 'done' ? 1 : prog(t.clock, t.durationMs, now)
  return <CountdownRing progress={p} status={t.clock.status} size={150}><Time clock={t.clock} durationMs={t.durationMs} className="font-mono text-3xl tabular-nums" /><p className="text-xs text-muted">{t.clock.status === 'done' ? 'Complete' : t.clock.status === 'paused' ? 'Paused' : t.clock.status === 'running' ? 'Running' : 'Ready'}</p></CountdownRing>
}

function Card({ t }: { t: TimerItem }) {
  const { chronos } = useApp()
  const c: Clock = t.clock
  const act = (op: 'start' | 'pause' | 'resume' | 'reset' | 'remove' | 'compact') => chronos({ t: 'timerDo', id: t.id, op, now: Date.now() })
  const main = c.status === 'running' ? <Button className="min-h-9" onClick={() => act('pause')} aria-label={`Pause ${t.label}`}>Pause</Button>
    : c.status === 'paused' ? <Button variant="solid" className="min-h-9" onClick={() => act('resume')} aria-label={`Resume ${t.label}`}>Resume</Button>
    : <Button variant="solid" className="min-h-9" onClick={() => act('start')} aria-label={`${c.status === 'done' ? 'Restart' : 'Start'} ${t.label}`}>{c.status === 'done' ? 'Restart' : 'Start'}</Button>
  return (
    <li className={cx('border p-3', c.status === 'running' ? 'border-accent' : c.status === 'done' ? 'border-practice' : 'border-line')}>
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate font-medium">{t.label}</p><p className="text-xs text-muted">{ACT_LABEL[t.category]} &middot; {fmtMinutes(t.durationMs)}</p></div>
        <button type="button" onClick={() => act('compact')} aria-pressed={t.compact} className="text-xs text-muted hover:text-ink">{t.compact ? 'Expand' : 'Compact'}<span className="sr-only"> {t.label}</span></button></div>
      {t.compact ? <p className="mt-2"><Time clock={c} durationMs={t.durationMs} className="font-mono text-2xl tabular-nums" /> {c.status === 'done' && <Tag>Complete</Tag>}</p>
        : <div className="mt-2 grid place-items-center"><Ring t={t} /></div>}
      {c.status === 'done' && !t.compact && <p role="status" className="mt-2 text-center text-practice">Complete. Time for a pause?</p>}
      <div className="mt-3 flex flex-wrap gap-2">{main}<Button className="min-h-9" onClick={() => act('reset')} aria-label={`Reset ${t.label}`}>Reset</Button><Button variant="quiet" className="min-h-9" onClick={() => act('remove')} aria-label={`Remove ${t.label}`}>Remove</Button></div>
    </li>
  )
}

export function TimerTab() {
  const { state, chronos } = useApp()
  const { timers, presets, prefs } = state.chronos
  const [label, setLabel] = useState(''), [h, setH] = useState(0), [m, setM] = useState(25), [s, setS] = useState(0), [cat, setCat] = useState<Activity>('study')
  const ms = ((h * 60 + m) * 60 + s) * 1000
  const add = () => { if (ms >= 1000) chronos({ t: 'timerAdd', label, durationMs: ms, category: cat }) }
  const startPreset = (p: { label: string; minutes: number; category: Activity }) => {
    chronos({ t: 'timerAdd', label: p.label, durationMs: p.minutes * 60000, category: p.category })
  }
  return (
    <div className="grid ws-gap xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-[var(--gap)]">
        <section aria-labelledby="new-h"><h2 id="new-h" className="eyebrow">New timer</h2>
          <form className="mt-2 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); add() }}>
            <label className="text-xs text-muted">Label<input className="mt-1 block min-h-9 w-44 rounded-sm border border-edge bg-surface px-2 text-ink" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Optional" /></label>
            <label className="text-xs text-muted">Hours<input type="number" min={0} max={23} className={cx(num, 'mt-1 block text-ink')} value={h} onChange={(e) => setH(Math.max(0, Number(e.target.value)))} /></label>
            <label className="text-xs text-muted">Minutes<input type="number" min={0} max={599} className={cx(num, 'mt-1 block text-ink')} value={m} onChange={(e) => setM(Math.max(0, Number(e.target.value)))} /></label>
            <label className="text-xs text-muted">Seconds<input type="number" min={0} max={59} className={cx(num, 'mt-1 block text-ink')} value={s} onChange={(e) => setS(Math.min(59, Math.max(0, Number(e.target.value))))} /></label>
            <label className="text-xs text-muted">Category<select className="mt-1 block min-h-9 rounded-sm border border-edge bg-surface px-2 text-ink" value={cat} onChange={(e) => setCat(e.target.value as Activity)}>{(Object.keys(ACT_LABEL) as Activity[]).map((a) => <option key={a} value={a}>{ACT_LABEL[a]}</option>)}</select></label>
            <Button type="submit" variant="solid" disabled={ms < 1000}>Add timer</Button>
            <Button disabled={ms < 60000} onClick={() => chronos({ t: 'presetAdd', label: label || `${Math.ceil(ms / 60000)} min`, minutes: Math.ceil(ms / 60000), category: cat })}>Save as preset</Button>
          </form>
        </section>
        <section aria-labelledby="pre-h"><h2 id="pre-h" className="eyebrow">Saved presets</h2>
          {presets.length === 0 ? <p className="mt-2 text-muted">No presets yet. Set a duration above and choose Save as preset.</p> : (
            <ul className="mt-2 flex flex-wrap gap-2">{presets.map((p) => (
              <li key={p.id} className="flex border border-line"><button type="button" onClick={() => startPreset(p)} className="min-h-9 px-3 hover:text-accent">{p.label} <span className="font-mono text-muted">{p.minutes} min</span><span className="sr-only">: add timer</span></button>
                <button type="button" aria-label={`Remove preset ${p.label}`} onClick={() => chronos({ t: 'presetRemove', id: p.id })} className="min-h-9 px-2 text-xs text-muted hover:text-ink">Remove</button></li>))}</ul>)}
        </section>
        <section aria-labelledby="cards-h"><h2 id="cards-h" className="eyebrow">Timers ({timers.length})</h2>
          {timers.length === 0 ? <p className="mt-2 border border-dashed border-line p-4 text-muted">No timers yet. Add one above or choose a preset. Several timers can run at the same time.</p>
            : <ul className="mt-2 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">{timers.map((t) => <Card key={t.id} t={t} />)}</ul>}
        </section>
      </div>
      <aside aria-labelledby="pref-h" className="space-y-3 border-t border-line pt-3 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
        <h2 id="pref-h" className="eyebrow">Notification and sound</h2>
        <div><p className="mb-1 text-xs text-muted">When a timer finishes</p>
          <Segmented label="Notification" value={prefs.notify} options={[['off', 'Silent'], ['in-app', 'In-app'], ['browser', 'Browser']]} onChange={(v) => {
            chronos({ t: 'prefs', patch: { notify: v } })
            if (v === 'browser' && typeof Notification !== 'undefined' && Notification.permission === 'default') void Notification.requestPermission()
          }} /></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.chime} onChange={(e) => chronos({ t: 'prefs', patch: { chime: e.target.checked } })} className="accent-[#c5af89]" />Play a short chime (generated tone)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.floating} onChange={(e) => chronos({ t: 'prefs', patch: { floating: e.target.checked } })} className="accent-[#c5af89]" />Show floating timer outside Chronos</label>
        <p className="text-xs text-muted">Prototype limits: timers use timestamps and keep correct time while this tab stays open. They are lost on reload. Browser notifications and chimes work only while the page is open and are not guaranteed.</p>
      </aside>
    </div>
  )
}
