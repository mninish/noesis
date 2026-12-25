import { useApp, useWs } from '../app/store'
import { Button, Chip, Icon, StatusMark, Tag, TypeTag, cx } from '../design-system/ui'
import { ITEMS, OUTCOMES, SUBJECT, TOPICS, UNITS } from '../fixtures/sample'
import { topicSummary } from '../domain/metrics'
import type { ItemType } from '../domain/types'

const TYPES: ItemType[] = ['fact', 'concept', 'practice']
const FACTOR = 1.4 // demonstration beginner factor, unvalidated

export function Explorer() {
  const { state, dispatch, go } = useApp()
  const [q, setQ] = useWs('exp.q', '')
  const [fcp, setFcp] = useWs<ItemType[]>('exp.fcp', [])
  const needle = q.trim().toLowerCase()
  const filtering = needle !== '' || fcp.length > 0
  const matchItem = (i: (typeof ITEMS)[number]) => fcp.length === 0 || fcp.includes(i.type)
  const topics = TOPICS.filter((t) => {
    const its = ITEMS.filter((i) => i.topicId === t.id)
    const textHit = !needle || t.title.toLowerCase().includes(needle) || its.some((i) => i.title.toLowerCase().includes(needle))
    return textHit && its.some(matchItem)
  })
  const topic = TOPICS.find((t) => t.id === state.topicId) ?? TOPICS[0]
  const unit = UNITS.find((u) => u.id === topic.unitId)!
  const all = ITEMS.filter((i) => i.topicId === topic.id)
  const items = all.filter(matchItem)
  const sum = topicSummary(ITEMS, state.learning, topic.id)
  const toggle = (t: ItemType) => setFcp(fcp.includes(t) ? fcp.filter((x) => x !== t) : [...fcp, t])
  const clear = () => { setQ(''); setFcp([]) }
  const outcomes = OUTCOMES.filter((o) => o.unitIds.includes(unit.id))

  return (
    <div className="grid ws-gap xl:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Curriculum tree">
        <p className="eyebrow">Curriculum explorer</p>
        <h1 className="ws-title mt-1 text-2xl">{SUBJECT.title}</h1>
        <p className="mt-1 text-xs text-muted">Fictional fixture &middot; version sample-0 &middot; contact hours <span className="text-academic">not provided</span></p>
        <label className="mt-3 block"><span className="sr-only">Search topics</span>
          <input type="search" placeholder="Search topics" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-9 w-full rounded-sm border border-edge bg-surface px-3" /></label>
        <div role="group" aria-label="Filter by category" className="mt-2 flex flex-wrap gap-1.5">
          {TYPES.map((t) => <Chip key={t} pressed={fcp.includes(t)} onClick={() => toggle(t)}>{t[0].toUpperCase() + t.slice(1)}</Chip>)}
          {filtering && <Button variant="quiet" className="min-h-8 px-2 text-xs" onClick={clear}>Clear</Button>}
        </div>
        <p className="sr-only" role="status">{topics.length} topics shown</p>
        {topics.length === 0 ? <p className="mt-6 text-muted">No topics match. Try fewer filters.</p> : (
          <ul className="mt-3">
            {UNITS.map((u) => {
              const ts = topics.filter((t) => t.unitId === u.id)
              if (!ts.length) return null
              const isOpen = filtering || state.expanded.includes(u.id)
              const us = ITEMS.filter((i) => ts.some((t) => t.id === i.topicId))
              const done = us.filter((i) => state.learning[i.id].status === 'studied').length
              return (
                <li key={u.id} className="border-t border-line">
                  <button type="button" aria-expanded={isOpen} disabled={filtering} onClick={() => dispatch({ t: 'expand', id: u.id })} className="flex min-h-9 w-full items-center gap-1.5 text-left">
                    <Icon name="chevron" className={cx('text-muted transition-transform duration-[120ms]', isOpen && 'rotate-90')} /><span className="flex-1">{u.title}</span>
                    <span className="font-mono text-[11px] text-muted">{u.hours === null ? 'h n/a' : `${u.hours} h`} &middot; {done}/{us.length}</span></button>
                  {isOpen && (
                    <ul className="mb-1 ml-2.5 border-l border-line">
                      {ts.map((t) => { const s = topicSummary(ITEMS, state.learning, t.id); return (
                        <li key={t.id}><button type="button" aria-current={t.id === topic.id ? 'true' : undefined} onClick={() => dispatch({ t: 'topic', topicId: t.id })}
                          className={cx('flex min-h-9 w-full items-center justify-between gap-2 pl-3 text-left transition-colors duration-[120ms]', t.id === topic.id ? 'text-accent' : 'text-muted hover:text-ink')}>
                          <span className="truncate">{t.title}</span><span className="font-mono text-[11px]">{s.studied}/{s.total}</span></button></li>) })}
                    </ul>)}
                </li>)
            })}
          </ul>)}
      </nav>

      <section aria-labelledby="topic-h" className="min-w-0">
        <p className="eyebrow">Unit {unit.id.slice(1)} &middot; {unit.title} &middot; {unit.hours === null ? 'hours not provided' : `${unit.hours} h`}</p>
        <h2 id="topic-h" className="ws-title mt-1 text-4xl">{topic.title}</h2>
        <p className="mt-2 max-w-2xl text-muted">{topic.summary}</p>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-y border-line py-3 md:grid-cols-4">
          {[['Learning items', `${sum.total} (${sum.byType.map((b) => `${b.count}${b.type[0].toUpperCase()}`).join(' ')})`], ['Studied', `${sum.studied} of ${sum.total}`], ['Baseline effort', `${sum.minutes} min`], ['Beginner estimate', `${Math.round(sum.minutes * FACTOR)} min`]].map(([k, v]) => (
            <div key={k}><dt className="eyebrow">{k}</dt><dd className="mt-1 font-mono">{v}</dd></div>))}
        </dl>

        <h3 className="eyebrow mt-5">Learning items{fcp.length ? ` (filtered: ${fcp.join(', ')})` : ''}</h3>
        {items.length === 0 ? <p className="mt-2 text-muted">No items of the selected category in this topic.</p> : (
          <table className="mt-1 w-full text-left">
            <caption className="sr-only">Learning items derived from {topic.title}</caption>
            <thead className="text-xs text-muted"><tr><th scope="col" className="py-1 font-normal">Category</th><th scope="col" className="font-normal">Item</th><th scope="col" className="font-normal">Min</th><th scope="col" className="font-normal">Status</th><th scope="col"><span className="sr-only">Action</span></th></tr></thead>
            <tbody>{items.map((i) => (
              <tr key={i.id} className="border-t border-line">
                <td className="ws-row pr-3"><TypeTag type={i.type} /></td><td className="pr-3">{i.title}</td><td className="pr-3 font-mono text-muted">{i.baselineMinutes}</td>
                <td className="pr-3"><StatusMark status={state.learning[i.id].status} /></td>
                <td className="text-right"><Button variant="quiet" className="min-h-8 px-2" aria-label={`Open ${i.title}`} onClick={() => go('learn', i.id)}>Open</Button></td></tr>))}</tbody>
          </table>)}

        <div className="mt-5 grid ws-gap lg:grid-cols-2">
          <div><h3 className="eyebrow">Effort breakdown</h3>
            <table className="mt-1 w-full text-left"><caption className="sr-only">Effort by category for this topic</caption>
              <thead className="text-xs text-muted"><tr><th scope="col" className="py-1 font-normal">Category</th><th scope="col" className="font-normal">Items</th><th scope="col" className="font-normal">Baseline</th><th scope="col" className="text-right font-normal">Beginner</th></tr></thead>
              <tbody>{TYPES.map((t) => { const of = all.filter((i) => i.type === t); const b = of.reduce((s, i) => s + i.baselineMinutes, 0); return (
                <tr key={t} className="border-t border-line"><td className="ws-row"><TypeTag type={t} /></td><td className="font-mono">{of.length}</td><td className="font-mono">{b} min</td><td className="text-right font-mono">{Math.round(b * FACTOR)} min</td></tr>) })}</tbody></table></div>
          <div><h3 className="eyebrow">Course outcomes (fictional, unit {unit.id.slice(1)})</h3>
            <ul className="mt-2 space-y-1.5">{outcomes.map((o) => <li key={o.id}><span className="font-mono text-accent">{o.code}</span> {o.text}</li>)}</ul></div>
        </div>

        <h3 className="eyebrow mt-5">Provenance: three separate layers</h3>
        <div className="mt-2 grid gap-px bg-line md:grid-cols-3">
          {[['Official structure', 'Units, topics and outcomes. Here: a fictional fixture. In the finished product: read-only verified data.', 'Not an official record'], ['Derived learning items', 'Facts, concepts and practice items derived from the structure. Reviewable and replaceable.', 'Proposed, sample'], ['Your records', 'Status, evidence and notes. Always yours; never written into the official layer.', 'This tab only']].map(([t, d, tag]) => (
            <div key={t} className="bg-canvas p-3"><p className="font-medium">{t}</p><p className="mt-1 text-xs text-muted">{d}</p><p className="mt-2"><Tag>{tag}</Tag></p></div>))}
        </div>
      </section>
    </div>
  )
}
