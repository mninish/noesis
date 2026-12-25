import { CARDS } from '../fixtures/sample'
import type { State } from '../app/store'

/** Cards not yet rated in the current pass. Shared by the Recall view, palette and inspector. */
export function recallQueue(s: Pick<State, 'attempts' | 'sessionStart'>) {
  const done = new Set(s.attempts.slice(s.sessionStart).map((a) => a.cardId))
  return CARDS.filter((c) => !done.has(c.id))
}
