import { useEffect, useRef } from 'react'
import { useApp, type State } from './store'
import { anyRunning } from './chronosState'
import { isCountdownDue } from '../domain/clock'
import { subscribeTick } from './tick'

/** Short synthesized chime (no audio file). May be blocked by the browser's autoplay policy. */
function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx(), o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = 660; g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.65)
  } catch { /* sound is optional */ }
}

function announce(msg: string, s: State, toast: (m: string) => void) {
  const p = s.chronos.prefs
  if (p.notify !== 'off') toast(msg)
  if (p.chime) chime()
  if (p.notify === 'browser' && typeof Notification !== 'undefined' && Notification.permission === 'granted') { try { new Notification('NOESIS', { body: msg }) } catch { /* not available */ } }
}

/** Detects finished countdowns from timestamps. It only ticks while a clock is running. Works only while this tab is open; background delivery is not guaranteed. */
export function ChronosRuntime() {
  const { state, chronos, toast } = useApp()
  const latest = useRef(state)
  useEffect(() => { latest.current = state })
  const active = anyRunning(state.chronos)
  useEffect(() => {
    if (!active) return
    return subscribeTick(() => {
      const s = latest.current, now = Date.now(), c = s.chronos
      for (const t of c.timers) if (isCountdownDue(t.clock, t.durationMs, now)) { chronos({ t: 'timerDone', id: t.id, now }); announce(`${t.label} finished`, s, toast) }
      const f = c.session
      if (f && f.phase === 'running' && f.config.mode !== 'stopwatch' && isCountdownDue(f.clock, f.config.focusMin * 60000, now)) { chronos({ t: 'focus', op: 'blockDone', now }); announce('Focus block complete', s, toast) }
      const il = c.interlude
      if (il.open && isCountdownDue(il.clock, il.minutes * 60000, now)) { chronos({ t: 'interlude', op: 'done', now }); announce('Break complete', s, toast) }
    })
  }, [active, chronos, toast])
  return null
}
