import { useApp, type View } from '../app/store'
import { Icon, cx } from '../design-system/ui'
import { ITEMS, SUBJECT, TOPICS, UNITS } from '../fixtures/sample'
import { topicSummary } from '../domain/metrics'

export const NAV: { id: View; label: string; key: string }[] = [
  { id: 'overview', label: 'Command Center', key: 'o' }, { id: 'explorer', label: 'Curriculum', key: 'c' }, { id: 'learn', label: 'Deep Learning', key: 'd' },
  { id: 'recall', label: 'Active Recall', key: 'r' }, { id: 'practice', label: 'Practice', key: 'p' }, { id: 'academic', label: 'Academic Work', key: 'a' },
  { id: 'chronos', label: 'Chronos', key: 't' },
]

/** Primary navigation + expandable subject hierarchy. `collapsed` shows an icon rail. */
export function SidebarContent({ collapsed }: { collapsed: boolean }) {
  const { state, dispatch, go } = useApp()
  const open = (id: string) => state.expanded.includes(id)
  return (
    <div className="flex flex-col py-3">
      <ul className="px-2">
        {NAV.map((n) => (
          <li key={n.id}>
            <button type="button" aria-current={state.view === n.id ? 'page' : undefined} aria-label={collapsed ? n.label : undefined} title={collapsed ? n.label : undefined} onClick={() => go(n.id)}
              className={cx('flex min-h-9 w-full items-center gap-3 rounded-sm px-2.5 text-[13px] transition-colors duration-[120ms]', state.view === n.id ? 'bg-surface text-accent' : 'text-muted hover:text-ink')}>
              <Icon name={n.id} />{!collapsed && <><span className="flex-1 text-left">{n.label}</span><span className="font-mono text-[11px] text-muted">g {n.key}</span></>}
            </button>
          </li>))}
      </ul>
      {!collapsed && (
        <nav aria-label="Subject hierarchy" className="mt-4 border-t border-line px-2 pt-3">
          <p className="eyebrow px-2.5 pb-1">Subject</p>
          <button type="button" aria-expanded={open('subject')} onClick={() => dispatch({ t: 'expand', id: 'subject' })} className="flex min-h-8 w-full items-center gap-1.5 px-2.5 text-left text-[13px] text-ink">
            <Icon name="chevron" className={cx('transition-transform duration-[120ms]', open('subject') && 'rotate-90')} />{SUBJECT.title}</button>
          {open('subject') && (
            <ul className="ml-3 border-l border-line">
              {UNITS.map((u) => (
                <li key={u.id}>
                  <button type="button" aria-expanded={open(u.id)} onClick={() => dispatch({ t: 'expand', id: u.id })} className="flex min-h-8 w-full items-center gap-1.5 pl-2.5 text-left text-xs text-muted hover:text-ink">
                    <Icon name="chevron" className={cx('transition-transform duration-[120ms]', open(u.id) && 'rotate-90')} />{u.title}</button>
                  {open(u.id) && (
                    <ul className="ml-3 border-l border-line">
                      {TOPICS.filter((t) => t.unitId === u.id).map((t) => {
                        const s = topicSummary(ITEMS, state.learning, t.id)
                        const cur = state.topicId === t.id && (state.view === 'explorer' || state.view === 'learn')
                        return (
                          <li key={t.id}><button type="button" aria-current={cur ? 'true' : undefined} onClick={() => { dispatch({ t: 'topic', topicId: t.id }); go('explorer') }}
                            className={cx('flex min-h-8 w-full items-center justify-between gap-2 pl-2.5 pr-1 text-left text-xs transition-colors duration-[120ms]', cur ? 'text-accent' : 'text-muted hover:text-ink')}>
                            <span className="truncate">{t.title}</span><span className="font-mono text-[10px]">{s.studied}/{s.total}</span></button></li>)
                      })}
                    </ul>)}
                </li>))}
            </ul>)}
        </nav>)}
    </div>
  )
}
