import { useApp } from '../../app/store'
import { CHRONOS_TABS, type ChronosTab } from '../../app/chronosState'
import { Tabs } from '../../design-system/ui'
import { OverviewTab } from './OverviewTab'
import { TimerTab } from './TimerTab'
import { StopwatchTab } from './StopwatchTab'
import { FocusTab } from './FocusTab'
import { InterludeTab } from './InterludeTab'
import { RhythmTab } from './RhythmTab'
import { HistoryTab } from './HistoryTab'

const PANELS: Record<ChronosTab, () => React.JSX.Element> = { overview: OverviewTab, timer: TimerTab, stopwatch: StopwatchTab, focus: FocusTab, interlude: InterludeTab, rhythm: RhythmTab, history: HistoryTab }

/** Chronos: the entry point for everything time-related. One state, seven views. */
export default function Chronos() {
  const { state, goChronos } = useApp()
  const tab = state.chronos.tab
  const Panel = PANELS[tab]
  const immersive = state.focus && tab === 'focus' && state.chronos.session
  return (
    <div className="space-y-[var(--gap)]">
      {!immersive && (<>
        <header><p className="eyebrow">Chronos &middot; time intelligence</p><h1 className="ws-title mt-1 text-3xl">{CHRONOS_TABS.find(([t]) => t === tab)![1]}</h1></header>
        <Tabs label="Chronos views" tabs={CHRONOS_TABS as unknown as [string, string][]} value={tab} onChange={(v) => goChronos(v as ChronosTab)} />
      </>)}
      <div role={immersive ? undefined : 'tabpanel'} id={immersive ? undefined : `panel-${tab}`} aria-labelledby={immersive ? undefined : `tab-${tab}`} tabIndex={immersive ? undefined : 0}><Panel /></div>
    </div>
  )
}
