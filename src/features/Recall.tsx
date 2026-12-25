import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useApp, useWs } from '../app/store'
import { Button, Kbd, TypeTag } from '../design-system/ui'
import { CARDS, ITEMS } from '../fixtures/sample'
import { recallQueue } from '../lib/recall'
import type { Rating } from '../domain/types'
import { D, EASE } from '../app/motion'

const RATINGS: { r: Rating; label: string; next: string }[] = [
  { r: 'again', label: 'Again', next: 'in 10 minutes' }, { r: 'hard', label: 'Hard', next: 'tomorrow' },
  { r: 'good', label: 'Good', next: 'in 3 days' }, { r: 'easy', label: 'Easy', next: 'in 7 days' },
]

export function Recall() {
  const { state, dispatch, go } = useApp()
  const [shown, setShown] = useWs('recall.shown', false)
  const queue = recallQueue(state)
  const card = queue[0]
  const doneCount = CARDS.length - queue.length
  const rate = (r: Rating) => { if (card && shown) { dispatch({ t: 'rate', cardId: card.id, itemId: card.itemId, rating: r }); setShown(false) } }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (state.palette || state.drawer || /INPUT|TEXTAREA|SELECT|BUTTON/.test(el.tagName) && e.key === ' ' || /INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === ' ' && card && !shown) { e.preventDefault(); setShown(true) }
      const n = Number(e.key)
      if (shown && n >= 1 && n <= 4) rate(RATINGS[n - 1].r)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pass = state.attempts.slice(state.sessionStart)
  if (!card) {
    const count = (r: Rating) => pass.filter((a) => a.rating === r).length
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <p className="eyebrow">Active recall &middot; session complete</p>
        <h1 className="ws-title mt-2 text-5xl">Queue clear.</h1>
        <p className="mt-3 text-muted">You rated {pass.length} sample cards this pass. History is kept for this tab: {state.attempts.length} attempts in total.</p>
        <table className="mt-6 w-full text-left"><caption className="sr-only">Ratings this pass</caption>
          <thead className="text-xs text-muted"><tr><th scope="col" className="py-1 font-normal">Rating</th><th scope="col" className="font-normal">Cards</th><th scope="col" className="font-normal">Simulated next review</th></tr></thead>
          <tbody>{RATINGS.map((x) => <tr key={x.r} className="border-t border-line"><td className="ws-row">{x.label}</td><td className="font-mono">{count(x.r)}</td><td className="text-muted">{x.next}</td></tr>)}</tbody></table>
        <p className="mt-3 text-xs text-muted">Cards rated Again or Hard would return sooner. Intervals are simulated labels, not a scheduler.</p>
        <div className="mt-6 flex gap-3"><Button variant="solid" onClick={() => dispatch({ t: 'newPass' })}>Start another pass</Button><Button onClick={() => go('overview')}>Back to Command Center</Button></div>
      </div>)
  }
  const item = ITEMS.find((i) => i.id === card.itemId)!
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="sr-only">Active Recall</h1>
      <div className="flex items-baseline justify-between gap-4">
        <p className="eyebrow">Active recall &middot; {queue.length} due</p>
        <p className="flex items-center gap-3 text-xs text-muted"><span>Card {doneCount + 1} of {CARDS.length}</span><TypeTag type={item.type} /></p>
      </div>
      <div role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={CARDS.length} aria-valuenow={doneCount} aria-valuetext={`${doneCount} of ${CARDS.length} cards rated`} className="mt-3 h-[3px] bg-line">
        <motion.div className="h-full bg-accent" initial={false} animate={{ width: `${(doneCount / CARDS.length) * 100}%` }} transition={{ duration: D.progress, ease: EASE }} />
      </div>
      <div className="mt-8 min-h-64 border-y border-line py-10" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={card.id + String(shown)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: D.hover } }} transition={{ duration: D.card, ease: EASE }}>
            <p className="eyebrow">{shown ? 'Answer' : 'Question'}</p>
            <p className="ws-title mt-4 text-4xl md:text-5xl">{shown ? card.a : card.q}</p>
            {shown && <p className="mt-5 text-sm text-muted">Question: {card.q}</p>}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-6 min-h-24">
        {!shown ? (
          <div className="flex flex-wrap items-center gap-4"><Button variant="solid" onClick={() => setShown(true)}>Reveal answer</Button><span className="text-sm text-muted">or press <Kbd>Space</Kbd>. Try to recall it first.</span></div>
        ) : (
          <div><p className="mb-2 text-sm text-muted">How well did you recall it? Keys <Kbd>1</Kbd>-<Kbd>4</Kbd></p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {RATINGS.map((x, i) => <Button key={x.r} onClick={() => rate(x.r)} className="flex-col items-start py-2"><span>{i + 1} &middot; {x.label}</span><span className="text-xs font-normal text-muted">{x.next}</span></Button>)}
            </div></div>)}
      </div>
      <p className="mt-6 text-xs text-muted">Review intervals are simulated labels, not a real scheduler. Ratings add assessed recall evidence to the linked fact only.</p>
    </div>
  )
}
