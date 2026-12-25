import { useApp } from '../../app/store'
import { Button, Tag } from '../../design-system/ui'
import { fmtMinutes } from '../../domain/clock'
import { longDay, dayKey, hhmm } from '../../domain/time'

export function InterludeTab() {
  const { state, chronos } = useApp()
  const il = state.chronos.interlude
  const breaks = state.chronos.sessions.filter((s) => s.type === 'break').sort((a, b) => b.start - a.start).slice(0, 6)
  return (
    <div className="grid ws-gap lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="il-h" className="max-w-xl">
        <p className="eyebrow">The Interlude</p>
        <h2 id="il-h" className="ws-title mt-2 text-5xl italic">Between chapters.</h2>
        <p className="mt-3 text-[1.1em] text-muted">Even a curious mind deserves a quiet moment. Study with intention. Rest without guilt.</p>
        <p className="mt-4">Entering The Interlude moves you from the analytical workspace into a quiet, warmer space with a gentle countdown, optional ambient sound controls, an optional rest reflection and an optional beverage journal, Café Noesis.</p>
        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="text-xs text-muted">Break length (minutes)<input type="number" min={1} max={60} value={il.minutes} onChange={(e) => chronos({ t: 'interludeSet', patch: { minutes: Math.min(60, Math.max(1, Number(e.target.value))) } })} className="mt-1 block min-h-9 w-24 rounded-sm border border-edge bg-surface px-2 font-mono text-ink" /></label>
          {[5, 10, 15].map((m) => <Button key={m} aria-pressed={il.minutes === m} onClick={() => chronos({ t: 'interludeSet', patch: { minutes: m } })}>{m} min</Button>)}
          <Button variant="solid" onClick={() => chronos({ t: 'interludeOpen', minutes: il.minutes, returnView: 'chronos', resumeSession: false })}>Enter The Interlude</Button>
        </div>
        <label className="mt-5 flex items-start gap-2"><input type="checkbox" checked={state.chronos.prefs.quiet} onChange={(e) => chronos({ t: 'prefs', patch: { quiet: e.target.checked } })} className="mt-1 accent-[#c5af89]" /><span>Quiet mode<span className="block text-xs text-muted">Temporarily hides academic and proficiency metrics across the app. Turn it off here or from the command palette.</span></span></label>
        <p className="mt-6 border-l-2 border-line pl-3 text-xs text-muted">There are no targets, streaks or rewards for rest or for beverages. Ambient sound controls are labelled placeholders: no audio is played in this prototype.</p>
      </section>
      <aside aria-labelledby="rb-h" className="border-t border-line pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        <div className="flex items-baseline justify-between"><h2 id="rb-h" className="eyebrow">Recent breaks</h2><Tag>Includes simulated records</Tag></div>
        <ul className="mt-2 divide-y divide-line">{breaks.map((b) => <li key={b.id} className="ws-row flex justify-between gap-3"><span>{longDay(dayKey(b.start))} <span className="text-muted">{hhmm(b.start)}</span></span><span className="font-mono text-muted">{fmtMinutes(b.activeMs)}{b.simulated ? ' (sim)' : ''}</span></li>)}{breaks.length === 0 && <li className="text-muted">None yet.</li>}</ul>
      </aside>
    </div>
  )
}
