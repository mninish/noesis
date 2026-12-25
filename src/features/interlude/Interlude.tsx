import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useApp } from '../../app/store'
import { CountdownRing } from '../../viz/svg'
import { Time } from '../chronos/common'
import { useNow } from '../../app/tick'
import { progress as prog, fmtMinutes } from '../../domain/clock'
import { pad, hhmm } from '../../domain/time'
import type { Drink, SoundKind } from '../../app/chronosState'

const SOUNDS: [SoundKind, string][] = [['silence', 'Silence'], ['cafe', 'Café ambience'], ['rain', 'Rain'], ['library', 'Library'], ['fireplace', 'Fireplace']]
const DRINKS: Drink['kind'][] = ['Water', 'Coffee', 'Tea', 'Milk', 'Other']
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])'
const nowHHMM = () => hhmm(Date.now())
const btn = 'min-h-10 border border-[#8c7459] px-4 text-sm text-[#f1e4d2] transition-colors duration-[120ms] hover:border-[#d9a66c] hover:text-[#d9a66c] aria-pressed:border-[#d9a66c] aria-pressed:text-[#d9a66c]'

function Ring() {
  const { state } = useApp(), il = state.chronos.interlude, now = useNow()
  const dur = il.minutes * 60000
  return <CountdownRing progress={il.clock.status === 'done' ? 1 : prog(il.clock, dur, now)} size={220} status={il.clock.status}>
    <Time clock={il.clock} durationMs={dur} className="font-mono text-5xl tabular-nums text-[#f1e4d2]" /></CountdownRing>
}

function Journal() {
  const { state, chronos } = useApp()
  const [note, setNote] = useState('')
  const [time, setTime] = useState(nowHHMM)
  const add = (kind: Drink['kind']) => {
    const [h, m] = time.split(':').map(Number), d = new Date(); d.setHours(h || 0, m || 0, 0, 0)
    chronos({ t: 'drinkAdd', kind, at: d.getTime(), note: note.trim() }); setNote(''); setTime(nowHHMM())
  }
  return (
    <details className="border border-[#8c7459]/60 p-3">
      <summary className="cursor-pointer text-[#f1e4d2]">Café Noesis <span className="text-[#c2ab92]">(optional beverage journal)</span></summary>
      <div className="mt-3 space-y-3">
        <p className="text-xs text-[#c2ab92]">A small personal ritual log. No totals, targets or goals. Kept in this tab only.</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs text-[#c2ab92]">Time<input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 block min-h-9 border border-[#8c7459] bg-transparent px-2 font-mono text-[#f1e4d2]" /></label>
          <label className="min-w-40 flex-1 text-xs text-[#c2ab92]">Note (optional)<input value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 block min-h-9 w-full border border-[#8c7459] bg-transparent px-2 text-[#f1e4d2]" /></label>
        </div>
        <div role="group" aria-label="Add a beverage" className="flex flex-wrap gap-2">{DRINKS.map((k) => <button key={k} type="button" className={btn} onClick={() => add(k)}>+ {k}</button>)}</div>
        {state.chronos.drinks.length > 0 && <ul aria-label="Journal entries" className="divide-y divide-[#8c7459]/40">{state.chronos.drinks.map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-1.5"><span className="font-mono text-[#c2ab92]">{pad(new Date(d.at).getHours())}:{pad(new Date(d.at).getMinutes())}</span><span>{d.kind}</span><span className="flex-1 truncate text-[#c2ab92]">{d.note}</span>
            <button type="button" aria-label={`Remove ${d.kind} entry`} onClick={() => chronos({ t: 'drinkRemove', id: d.id })} className="px-2 text-xs text-[#c2ab92] hover:text-[#f1e4d2]">Remove</button></li>))}</ul>}
      </div>
    </details>
  )
}

/** The Interlude: an immersive, warmer break space. Rendered above the workspace, which is inert while it is open. */
export default function Interlude() {
  const { state, chronos, goChronos } = useApp()
  const il = state.chronos.interlude, st = il.clock.status
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLElement>('button')?.focus()
    return () => prev?.focus()
  }, [])
  const leave = () => {
    chronos({ t: 'interlude', op: 'leave', now: Date.now() })
    const f = state.chronos.session
    if (il.resumeSession && f && f.phase === 'awaiting-break') chronos({ t: 'focus', op: 'nextCycle', now: Date.now() })
    goChronos(il.resumeSession ? 'focus' : 'interlude')
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); leave(); return }
    if (e.key !== 'Tab') return
    const f = Array.from(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((n) => n.offsetParent !== null || n.tagName === 'SUMMARY')
    if (!f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }
  return (
    <motion.div ref={box} role="dialog" aria-modal="true" aria-label="The Interlude" onKeyDown={onKey}
      className="fixed inset-0 z-[60] overflow-y-auto text-[#f1e4d2]" initial={{ opacity: 0, backgroundColor: '#141310' }} animate={{ opacity: 1, backgroundColor: '#1b130e' }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
      <div className="mx-auto flex min-h-full max-w-xl flex-col items-center px-6 py-10 text-center">
        <svg aria-hidden width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="#d9a66c" strokeWidth="1.6" strokeLinecap="round"><path className="steam" d="M20 16c-3-3 3-5 0-9M28 16c-3-3 3-5 0-9M36 16c-3-3 3-5 0-9" /><path d="M12 22h30v12a10 10 0 01-10 10h-10a10 10 0 01-10-10zM42 25h3a4 4 0 010 9h-3" /></svg>
        <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#c2ab92]">The Interlude</p>
        <h1 className="mt-2 font-display text-5xl italic md:text-6xl">{st === 'done' ? 'Welcome back.' : 'Between chapters.'}</h1>
        <p className="mt-3 text-[#c2ab92]">{st === 'done' ? 'Study with intention. Rest without guilt.' : 'Even a curious mind deserves a quiet moment.'}</p>

        {st === 'idle' && (
          <div className="mt-8 space-y-4">
            <div role="group" aria-label="Break length" className="flex flex-wrap justify-center gap-2">{[5, 10, 15].map((m) => <button key={m} type="button" aria-pressed={il.minutes === m} className={btn} onClick={() => chronos({ t: 'interludeSet', patch: { minutes: m } })}>{m} min</button>)}
              <label className="flex items-center gap-2 text-sm text-[#c2ab92]">Custom<input type="number" min={1} max={60} value={il.minutes} onChange={(e) => chronos({ t: 'interludeSet', patch: { minutes: Math.min(60, Math.max(1, Number(e.target.value))) } })} className="min-h-10 w-20 border border-[#8c7459] bg-transparent px-2 font-mono text-[#f1e4d2]" /></label></div>
            <button type="button" className={`${btn} border-[#d9a66c] bg-[#d9a66c] !text-[#1b130e] hover:!text-[#1b130e]`} onClick={() => chronos({ t: 'interlude', op: 'begin', now: Date.now() })}>Begin {il.minutes} minute break</button>
          </div>)}

        {(st === 'running' || st === 'paused') && (
          <div className="mt-8 space-y-5"><Ring /><p role="status" className="text-sm text-[#c2ab92]">{st === 'paused' ? 'Paused. Take the time you need.' : 'Rest. There is nothing to do.'}</p>
            <button type="button" className={btn} onClick={() => chronos({ t: 'interlude', op: st === 'paused' ? 'resume' : 'pause', now: Date.now() })}>{st === 'paused' ? 'Resume' : 'Pause'}</button></div>)}

        {st === 'done' && (
          <div role="status" className="mt-8 space-y-2"><Ring /><p className="font-display text-2xl">{fmtMinutes(il.minutes * 60000)} of rest.</p>
            <p className="text-sm text-[#c2ab92]">Break complete. Nothing was measured except time.</p></div>)}

        <div className="mt-8 w-full space-y-4 text-left">
          <fieldset className="border border-[#8c7459]/60 p-3"><legend className="px-1 text-xs uppercase tracking-[0.16em] text-[#c2ab92]">Ambient sound (placeholder)</legend>
            <div role="group" aria-label="Soundscape" className="flex flex-wrap gap-2">{SOUNDS.map(([k, l]) => <button key={k} type="button" aria-pressed={il.sound === k} className={btn} onClick={() => chronos({ t: 'interludeSet', patch: { sound: k } })}>{l}</button>)}</div>
            <label className="mt-3 flex items-center gap-3 text-sm text-[#c2ab92]">Volume<input type="range" min={0} max={100} value={il.volume} disabled={il.sound === 'silence'} onChange={(e) => chronos({ t: 'interludeSet', patch: { volume: Number(e.target.value) } })} className="flex-1 accent-[#d9a66c]" aria-valuetext={`${il.volume} percent`} /></label>
            <p className="mt-2 text-xs text-[#c2ab92]">These controls are placeholders. No audio is played in this prototype.</p></fieldset>
          <label className="block text-sm text-[#c2ab92]">Rest reflection (optional)<textarea rows={2} value={il.reflection} onChange={(e) => chronos({ t: 'interludeSet', patch: { reflection: e.target.value } })} className="mt-1 block w-full border border-[#8c7459] bg-transparent p-2 text-[#f1e4d2]" placeholder="What does your mind feel like right now?" /></label>
          <Journal />
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={state.chronos.prefs.quiet} onChange={(e) => chronos({ t: 'prefs', patch: { quiet: e.target.checked } })} className="mt-1 accent-[#d9a66c]" /><span>Quiet mode<span className="block text-xs text-[#c2ab92]">Hides academic and proficiency metrics until you turn it off.</span></span></label>
        </div>

        <div className="mt-8"><button type="button" className={btn} onClick={leave}>{st === 'done' ? 'Return to study' : st === 'idle' ? 'Not now' : 'End break and return to study'}</button>
          <p className="mt-2 text-xs text-[#c2ab92]">Esc also returns.</p></div>
      </div>
    </motion.div>
  )
}
