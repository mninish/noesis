// Reusable exercise components. `kind` selects the attempt input, so code, numeric and written exercises share one layout.
import { Button, Tag, cx } from '../../design-system/ui'
import type { Exercise } from '../../domain/types'

export function ExerciseNav({ list, idx, onPick }: { list: { id: string; title: string; kind: string; done: boolean }[]; idx: number; onPick: (n: number) => void }) {
  return (
    <nav aria-label="Exercises"><ol className="flex flex-wrap gap-2">
      {list.map((e, n) => (
        <li key={e.id}><button type="button" aria-current={n === idx ? 'true' : undefined} onClick={() => onPick(n)}
          className={cx('flex min-h-9 items-center gap-2 border px-3 text-left transition-colors duration-[120ms]', n === idx ? 'border-accent text-ink' : 'border-line text-muted hover:text-ink')}>
          <span className="font-mono text-xs">{n + 1}</span><span className="max-w-[11rem] truncate">{e.title}</span><Tag>{e.kind}</Tag>{e.done && <span className="text-xs text-practice">evidence</span>}</button></li>))}
    </ol></nav>
  )
}

export function HintLadder({ hints, shown, onReveal }: { hints: string[]; shown: number; onReveal: () => void }) {
  return (
    <section aria-labelledby="hint-h"><h3 id="hint-h" className="eyebrow">Progressive hints</h3>
      {shown > 0 && <ol className="mt-2 space-y-1.5">{hints.slice(0, shown).map((h, i) => <li key={h} className="border-l-2 border-practice pl-3"><span className="font-mono text-xs text-muted">Hint {i + 1}</span> {h}</li>)}</ol>}
      <Button className="mt-2 min-h-9" disabled={shown >= hints.length} onClick={onReveal}>{shown >= hints.length ? 'All hints shown' : `Reveal hint ${shown + 1} of ${hints.length}`}</Button>
    </section>
  )
}

export function AttemptPane({ ex, value, onChange }: { ex: Exercise; value: string; onChange: (v: string) => void }) {
  const field = 'mt-2 w-full rounded-sm border border-edge bg-surface p-3 leading-relaxed'
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  let check: string | null = null
  if (ex.kind === 'numeric' && value !== '') check = Number(value) === ex.answer ? 'Matches the worked answer.' : 'Differs from the worked answer. Compare your steps.'
  return (
    <section aria-labelledby="att-h">
      <h3 id="att-h" className="eyebrow">Your attempt {ex.kind === 'code' && <Tag>Not executed: this prototype never runs code</Tag>}</h3>
      {ex.kind === 'code' && <textarea aria-label="Your attempt (code)" rows={9} spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} className={cx(field, 'font-mono')} />}
      {ex.kind === 'written' && <><textarea aria-label="Your written answer" rows={6} value={value} onChange={(e) => onChange(e.target.value)} className={field} /><p className="mt-1 text-xs text-muted">{words} words</p></>}
      {ex.kind === 'numeric' && (<div className="mt-2 flex items-center gap-2"><input aria-label={`Your answer in ${ex.unit}`} type="number" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="min-h-10 w-40 rounded-sm border border-edge bg-surface px-3 font-mono" /><span className="text-muted">{ex.unit}</span></div>)}
      {check && <p role="status" className="mt-2 text-sm">{check}</p>}
    </section>
  )
}

export function WorkedExample({ ex, open, onToggle }: { ex: Exercise; open: boolean; onToggle: () => void }) {
  return (
    <section><Button aria-expanded={open} onClick={onToggle} className="min-h-9">{open ? 'Hide worked example' : 'Compare with a worked example'}</Button>
      {open && <pre className={cx('mt-2 overflow-x-auto whitespace-pre-wrap border border-line p-3 text-practice', ex.kind === 'code' ? 'font-mono' : 'font-sans')}>{ex.worked}</pre>}</section>
  )
}

export function Reflection({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <label className="block"><span className="eyebrow">Reflection</span><textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder="What went wrong, or what would you change?" className="mt-2 w-full rounded-sm border border-edge bg-surface p-3" /></label>
}

export function EvidenceControls({ current, onRecord }: { current: string; onRecord: (score: number, label: string) => void }) {
  return (
    <fieldset><legend className="eyebrow">Record how it went (self-report)</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {([[25, 'Followed the solution'], [50, 'Guided attempt'], [75, 'Independent'], [100, 'New variation']] as const).map(([s, l]) => <Button key={s} className="min-h-9" onClick={() => onRecord(s, l)}>{l}</Button>)}
      </div>
      <p className="mt-2 text-sm text-muted" data-testid="practice-evidence">{current}</p>
    </fieldset>
  )
}
