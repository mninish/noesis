import { Button, Meter } from '../design-system/ui'
import { useInspectorModel } from './inspectorModel'

/** The single shared contextual inspector. Used docked (wide screens) and inside a drawer (narrow screens). */
export function InspectorContent({ headingId }: { headingId: string }) {
  const m = useInspectorModel()
  return (
    <div className="space-y-5 p-4 text-[13px]">
      <div>
        <p className="eyebrow">{m.kind}</p>
        <h2 id={headingId} className="display mt-1.5 text-2xl">{m.title}</h2>
      </div>
      {m.meters?.map((x) => <Meter key={x.label} label={x.label} value={x.value} tone={x.tone} detail={x.detail} />)}
      <dl className="divide-y divide-line border-y border-line">
        {m.fields.map((f) => (
          <div key={f.label} className="flex items-baseline justify-between gap-4 py-2"><dt className="text-muted">{f.label}</dt><dd className="text-right">{f.value}</dd></div>))}
      </dl>
      {m.controls?.map((c) => (
        <label key={c.label} className="block text-muted">{c.label}
          <select value={c.value} onChange={(e) => c.onChange(e.target.value)} className="mt-1 block w-full rounded-sm border border-edge bg-surface px-2 py-2 text-ink">
            {c.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>))}
      {m.actions && <div className="flex flex-wrap gap-2">{m.actions.map((a) => <Button key={a.label} variant={a.variant ?? 'line'} onClick={a.onClick}>{a.label}</Button>)}</div>}
      {m.note && <p className="border-l-2 border-line pl-3 text-xs text-muted">{m.note}</p>}
    </div>
  )
}
