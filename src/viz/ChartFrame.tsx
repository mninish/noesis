import type { ReactNode } from 'react'
import { Tag } from '../design-system/ui'
import { SIM_LABEL } from '../fixtures/chronos'

export interface DataTableSpec { columns: string[]; rows: (string | number)[][] }

/** Shared wrapper for every chart: title, simulated label, text summary, empty state and a data-table alternative. */
export function ChartFrame({ id, title, summary, simulated = true, empty, emptyText = 'No data in this range.', table, children }: {
  id: string; title: string; summary: string; simulated?: boolean; empty?: boolean; emptyText?: string; table?: DataTableSpec; children: ReactNode
}) {
  return (
    <figure aria-labelledby={`${id}-t`} aria-describedby={`${id}-s`} className="min-w-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span id={`${id}-t`} className="eyebrow">{title}</span>{simulated && <Tag><span title={SIM_LABEL}>Simulated</span></Tag>}
      </figcaption>
      <p id={`${id}-s`} className="sr-only">{summary}</p>
      <div className="mt-2">{empty ? <p className="border border-dashed border-line p-4 text-muted">{emptyText}</p> : children}</div>
      {table && !empty && (
        <details className="mt-1 text-xs text-muted">
          <summary className="cursor-pointer py-1 hover:text-ink">View data as a table</summary>
          <div className="max-h-48 overflow-auto"><table className="mt-1 w-full text-left"><caption className="sr-only">{title}</caption>
            <thead><tr>{table.columns.map((c) => <th key={c} scope="col" className="pr-3 font-normal">{c}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((v, j) => <td key={j} className="py-0.5 pr-3 font-mono">{v}</td>)}</tr>)}</tbody></table></div>
        </details>)}
    </figure>
  )
}
