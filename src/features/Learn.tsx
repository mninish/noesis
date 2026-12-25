import { useApp, topicOf, useWs } from '../app/store'
import { Button, Icon, StatusMark, Tabs, Tag, TypeTag, cx } from '../design-system/ui'
import { EXERCISES, ITEMS, LINKS, RESOURCES } from '../fixtures/sample'
import { useEffect } from 'react'

const RUBRIC = [[0, 'Tried, unable'], [25, 'Recognise'], [50, 'Explain with help'], [75, 'Explain alone'], [100, 'Transfer to a new case']] as const

export function Learn() {
  const { state, dispatch, go, toast } = useApp()
  const [tab, setTab] = useWs('learn.tab', 'reading')
  const idx = Math.max(0, ITEMS.findIndex((i) => i.id === state.itemId))
  const item = ITEMS[idx]
  const topic = topicOf(item.topicId)
  const siblings = ITEMS.filter((i) => i.topicId === topic.id)
  const p = state.learning[item.id]
  const res = RESOURCES[topic.id]
  const prev = ITEMS[idx - 1], next = ITEMS[idx + 1]
  const exIdx = EXERCISES.findIndex((e) => e.itemId === item.id)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (state.palette || state.drawer || /INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === '[' && prev) go('learn', prev.id)
      if (e.key === ']' && next) go('learn', next.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={cx('grid ws-gap', !state.focus && 'xl:grid-cols-[15rem_minmax(0,1fr)]')}>
      {!state.focus && (
        <nav aria-label="Items in this topic">
          <p className="eyebrow">Deep learning</p>
          <h2 className="ws-title mt-1 text-2xl">{topic.title}</h2>
          <ul className="mt-3 border-l border-line">
            {siblings.map((i) => (
              <li key={i.id}><button type="button" aria-current={i.id === item.id ? 'true' : undefined} onClick={() => go('learn', i.id)}
                className={cx('-ml-px block w-full border-l-2 py-2 pl-3 text-left transition-colors duration-[120ms]', i.id === item.id ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink')}>
                <TypeTag type={i.type} /><span className="mt-0.5 block">{i.title}</span></button></li>))}
          </ul>
        </nav>)}

      <article className={cx('min-w-0', state.focus && 'mx-auto w-full max-w-3xl')} aria-labelledby="item-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">Item {idx + 1} of {ITEMS.length} &middot; sample text, fictional</p>
          <div className="flex gap-1.5">
            <Button className="min-h-8 px-2.5 text-xs" disabled={!prev} onClick={() => prev && go('learn', prev.id)} aria-label="Previous learning item" aria-keyshortcuts="[" title="Previous learning item ([)"><Icon name="chevron" className="rotate-180" />Previous</Button>
            <Button className="min-h-8 px-2.5 text-xs" disabled={!next} onClick={() => next && go('learn', next.id)} aria-label="Next learning item" aria-keyshortcuts="]" title="Next learning item (])">Next<Icon name="chevron" /></Button>
          </div>
        </div>
        <h1 id="item-h" className="ws-title mt-2 text-4xl md:text-5xl">{item.title}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-3 text-muted"><TypeTag type={item.type} /><StatusMark status={p.status} /><span>{item.baselineMinutes} min baseline</span></p>

        <div className="mt-5"><Tabs label="Resources" value={tab} onChange={setTab} tabs={[['reading', 'Reading'], ['slides', 'Slides preview'], ['reference', 'Reference']]} /></div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="mt-4 max-w-prose">
          {tab === 'reading' && <div className="space-y-4 font-display text-[1.35em] leading-relaxed text-ink/95">{topic.body.map((b) => <p key={b}>{b}</p>)}</div>}
          {tab === 'slides' && (<div><Tag>Simulated preview: no document processing yet</Tag>
            <ol className="mt-3 space-y-2">{res.slides.map((s, i) => <li key={s} className="flex gap-3 border border-line p-3"><span className="font-mono text-muted">{i + 1}</span>{s}</li>)}</ol></div>)}
          {tab === 'reference' && (<div><Tag>Fictional glossary</Tag>
            <dl className="mt-3 divide-y divide-line border-y border-line">{res.glossary.map(([t, d]) => <div key={t} className="ws-row"><dt className="font-medium">{t}</dt><dd className="text-muted">{d}</dd></div>)}</dl></div>)}
        </div>

        <div className="mt-6 grid ws-gap md:grid-cols-2">
          <section aria-labelledby="notes-h"><h2 id="notes-h" className="eyebrow">Personal notes (this tab only)</h2>
            <textarea aria-label="Personal notes" rows={5} value={state.notes[item.id] ?? ''} onChange={(e) => dispatch({ t: 'note', itemId: item.id, text: e.target.value })}
              placeholder="Explain it in your own words..." className="mt-2 w-full rounded-sm border border-edge bg-surface p-3 leading-relaxed" /></section>
          {!state.focus && (
            <section aria-labelledby="act-h"><h2 id="act-h" className="eyebrow">Study actions</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button onClick={() => dispatch({ t: 'status', itemId: item.id, status: 'learning' })} disabled={p.status === 'learning'}>Mark learning</Button>
                <Button variant="solid" onClick={() => { dispatch({ t: 'status', itemId: item.id, status: 'studied' }); toast('Marked as studied. Proficiency stays unassessed until you add evidence.') }} disabled={p.status === 'studied'}>Mark studied</Button>
                {item.type === 'fact' && <Button onClick={() => go('recall')}>Review in Active Recall</Button>}
                {exIdx >= 0 && <Button onClick={() => { dispatch({ t: 'ui', key: 'practice.idx', value: exIdx }); go('practice') }}>Open exercise</Button>}
              </div>
              <p className="mt-3 text-sm" data-testid="evidence-line">{p.evidence ? `${p.evidence.score}% - ${p.evidence.assessed ? 'assessed' : 'self-reported'} (${p.evidence.source})` : 'Unassessed. Studying alone is not evidence of mastery.'}</p>
              {item.type !== 'fact' && (
                <div role="group" aria-label="Self-check against the rubric" className="mt-2 grid gap-1">
                  {RUBRIC.map(([score, label]) => (
                    <button key={score} type="button" onClick={() => { dispatch({ t: 'evidence', itemId: item.id, evidence: { score, assessed: false, source: 'Self-report (this session)' } }); toast(`Self-report recorded: ${label}`) }}
                      className="flex min-h-8 justify-between border border-line px-3 text-left transition-colors duration-[120ms] hover:border-accent"><span>{label}</span><span className="font-mono text-muted">{score}</span></button>))}
                </div>)}
            </section>)}
        </div>

        {!state.focus && (LINKS[item.id]?.length ?? 0) > 0 && (
          <section className="mt-6" aria-labelledby="links-h"><h2 id="links-h" className="eyebrow">Linked learning items (fictional links)</h2>
            <ul className="mt-2 flex flex-wrap gap-2">{LINKS[item.id].map((id) => { const l = ITEMS.find((i) => i.id === id)!; return (
              <li key={id}><button type="button" onClick={() => go('learn', id)} className="flex min-h-9 items-center gap-2 border border-line px-3 transition-colors duration-[120ms] hover:border-accent"><TypeTag type={l.type} />{l.title}</button></li>) })}</ul></section>)}
      </article>
    </div>
  )
}
