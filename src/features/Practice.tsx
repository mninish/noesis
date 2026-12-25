import { useApp, useWs } from '../app/store'
import { EXERCISES, ITEMS } from '../fixtures/sample'
import { AttemptPane, EvidenceControls, ExerciseNav, HintLadder, Reflection, WorkedExample } from './exercise/Kit'

export function Practice() {
  const { state, dispatch, toast } = useApp()
  const [idx, setIdx] = useWs('practice.idx', 0)
  const [hints, setHints] = useWs<Record<string, number>>('practice.hints', {})
  const [open, setOpen] = useWs<Record<string, boolean>>('practice.open', {})
  const [answers, setAnswers] = useWs<Record<string, string>>('practice.answers', {})
  const [reflect, setReflect] = useWs<Record<string, string>>('practice.reflect', {})
  const ex = EXERCISES[idx] ?? EXERCISES[0]
  const item = ITEMS.find((i) => i.id === ex.itemId)!
  const ev = state.learning[item.id].evidence
  return (
    <div className="space-y-[var(--gap)]">
      <header><p className="eyebrow">Practice workspace</p>
        <div className="mt-2"><ExerciseNav idx={idx} onPick={setIdx} list={EXERCISES.map((e) => ({ id: e.id, kind: e.kind, title: ITEMS.find((i) => i.id === e.itemId)!.title, done: !!state.learning[e.itemId].evidence }))} /></div></header>
      <div className="grid ws-gap lg:grid-cols-2">
        <section aria-labelledby="ex-h" className="space-y-4">
          <h1 id="ex-h" className="ws-title text-3xl">{item.title}</h1>
          <div><h2 className="eyebrow">Problem statement</h2><p className="mt-2 text-[1.1em] leading-relaxed">{ex.prompt}</p></div>
          <HintLadder hints={ex.hints} shown={hints[ex.id] ?? 0} onReveal={() => setHints({ ...hints, [ex.id]: (hints[ex.id] ?? 0) + 1 })} />
        </section>
        <div className="space-y-4">
          <AttemptPane ex={ex} value={answers[ex.id] ?? ex.starter} onChange={(v) => setAnswers({ ...answers, [ex.id]: v })} />
          <WorkedExample ex={ex} open={!!open[ex.id]} onToggle={() => setOpen({ ...open, [ex.id]: !open[ex.id] })} />
          <Reflection value={reflect[ex.id] ?? ''} onChange={(v) => setReflect({ ...reflect, [ex.id]: v })} />
          <EvidenceControls current={ev ? `Current evidence: ${ev.score}% (${ev.source})` : 'No evidence yet: unassessed.'}
            onRecord={(score, label) => { dispatch({ t: 'evidence', itemId: item.id, evidence: { score, assessed: false, source: 'Self-report (practice)' } }); toast(`Recorded: ${label}`) }} />
        </div>
      </div>
    </div>
  )
}
