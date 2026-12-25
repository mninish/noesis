// A tiny external clock store. Components that show live time subscribe through useNow(); the interval only exists while something is subscribed.
// The snapshot is the current time rounded down to 250 ms so it is stable within one render.
import { useSyncExternalStore } from 'react'
const subs = new Set<() => void>()
let id: ReturnType<typeof setInterval> | undefined
export function subscribeTick(cb: () => void) {
  subs.add(cb)
  if (id === undefined) id = setInterval(() => subs.forEach((f) => f()), 250)
  return () => { subs.delete(cb); if (!subs.size && id !== undefined) { clearInterval(id); id = undefined } }
}
const snapshot = () => Math.floor(Date.now() / 250) * 250
export const useNow = () => useSyncExternalStore(subscribeTick, snapshot)
