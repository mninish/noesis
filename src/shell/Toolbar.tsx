import { densityOf, useApp, DEFAULT_DENSITY, topicOf, type View } from '../app/store'
import { Button, Icon, IconButton, Kbd, Segmented, cx } from '../design-system/ui'
import { SAMPLE_LABEL } from '../fixtures/sample'
import { ITEMS, SUBJECT, UNITS } from '../fixtures/sample'
import { NAV } from './Sidebar'
import { MiniTimer } from './MiniTimer'
import { CHRONOS_TABS } from '../app/chronosState'
import type { Density } from '../domain/types'

export function useCrumbs(): { label: string; to?: () => void }[] {
  const { state, go, dispatch } = useApp()
  const view = NAV.find((n) => n.id === state.view)!
  const base = [{ label: 'Noesis', to: () => go('overview') }, { label: SUBJECT.title, to: () => go('overview') }]
  const topic = topicOf(state.topicId)
  const unit = UNITS.find((u) => u.id === topic.unitId)!
  if (state.view === 'explorer') return [...base, { label: `Unit ${unit.id.slice(1)}: ${unit.title}` }, { label: topic.title }]
  if (state.view === 'learn') return [...base, { label: topic.title, to: () => go('explorer') }, { label: ITEMS.find((i) => i.id === state.itemId)!.title }]
  if (state.view === 'academic' && state.taskId) return [...base, { label: view.label, to: () => dispatch({ t: 'selectTask', id: null }) }, { label: state.tasks.find((t) => t.id === state.taskId)!.title }]
  if (state.view === 'chronos') return [...base, { label: 'Chronos', to: () => go('chronos') }, { label: CHRONOS_TABS.find(([t]) => t === state.chronos.tab)![1] }]
  return [...base, { label: view.label }]
}

const DENSITIES: [Density, string][] = [['compact', 'Compact'], ['comfortable', 'Comfortable'], ['immersive', 'Immersive']]

export function Toolbar({ wideNav, wideInspector }: { wideNav: boolean; wideInspector: boolean }) {
  const { state, dispatch } = useApp()
  const offline = state.sim === 'offline'
  const crumbs = useCrumbs()
  const view: View = state.view
  const overridden = state.density[view] !== undefined
  return (
    <header className="shrink-0">
      <div className="border-b border-line bg-surface px-4 py-1 text-center text-[11px] text-academic" role="note">{SAMPLE_LABEL}</div>
      {offline && <div role="status" className="border-b border-line px-4 py-1.5 text-center text-xs">Offline preview: local study and planning still work. External links and optional AI would be unavailable. <button className="ml-2 underline" onClick={() => dispatch({ t: 'sim', sim: 'none' })}>Dismiss</button></div>}
      <div className="flex h-12 items-center gap-2 border-b border-line px-2 md:px-3">
      <IconButton icon={wideNav ? 'sidebar' : 'menu'} label={wideNav ? (state.sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation') : 'Open navigation'}
        aria-pressed={wideNav ? !state.sidebarCollapsed : undefined} onClick={() => (wideNav ? dispatch({ t: 'sidebar' }) : dispatch({ t: 'drawer', drawer: 'nav' }))} />
      <span className="display hidden text-xl sm:inline">Noesis</span>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 truncate text-xs text-muted">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1
            return (
              <li key={c.label + i} className={cx('flex min-w-0 items-center gap-1.5', !last && i < crumbs.length - 2 && 'hidden lg:flex', !last && i >= crumbs.length - 2 && 'hidden md:flex')}>
                {c.to && !last ? <button type="button" onClick={c.to} className="truncate hover:text-ink">{c.label}</button> : <span aria-current={last ? 'page' : undefined} className={cx('truncate', last && 'text-ink')}>{c.label}</span>}
                {!last && <span aria-hidden className="text-line">/</span>}
              </li>)
          })}
        </ol>
      </nav>
      <div className="hidden items-center gap-2 md:flex">
        <Segmented label="Layout density" value={densityOf(state, view)} active options={DENSITIES} onChange={(d) => dispatch({ t: 'density', view, density: d })} />
        {overridden && <Button variant="quiet" className="min-h-8 px-2 text-xs" aria-label={`Reset density to workspace default (${DEFAULT_DENSITY[view]})`} onClick={() => dispatch({ t: 'density', view, density: null })}>Default</Button>}
      </div>
      <MiniTimer />
      <Button variant="line" onClick={() => dispatch({ t: 'palette', open: true })} aria-label="Search or run Ctrl K (command palette)" className="min-h-9 px-2.5"><Icon name="search" /><span className="hidden text-muted lg:inline">Search or run </span><span className="hidden sm:inline"><Kbd>Ctrl K</Kbd></span></Button>
      <IconButton icon="inspector" label={wideInspector ? (state.inspectorOpen ? 'Hide inspector' : 'Show inspector') : 'Open inspector'} aria-pressed={wideInspector ? state.inspectorOpen : undefined}
        onClick={() => (wideInspector ? dispatch({ t: 'inspector' }) : dispatch({ t: 'drawer', drawer: 'inspector' }))} />
      <IconButton icon="focus" label={state.focus ? 'Exit focus mode' : 'Enter focus mode'} aria-pressed={state.focus} onClick={() => dispatch({ t: 'focus' })} />
      </div>
    </header>
  )
}
