import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { CountdownRing, DayTimeline, Donut, HBars, Heatmap, Radial, Sparkline, type HeatDay } from '../viz/svg'
import { ChartFrame } from '../viz/ChartFrame'
import { DailyArea, DonutChart, EstActual, WeekdayBars, WeeklyStack } from '../viz/charts'
import { AppProvider } from '../app/store'
import { dailyTotals } from '../domain/analytics'

const wrap = (ui: React.ReactNode) => render(<AppProvider>{ui}</AppProvider>)

describe('SVG visualizations', () => {
  it('Radial: unassessed is a dashed ring with a dash, never zero', () => {
    const { container } = render(<Radial value={null} label="Practical proficiency" />)
    expect(screen.getByRole('img', { name: 'Practical proficiency: unassessed' })).toBeTruthy()
    expect(container.textContent).toBe('--')
    expect(container.textContent).not.toMatch(/0/)
    expect(container.querySelector('circle[stroke-dasharray="3 4"]')).toBeTruthy()
  })
  it('Radial: shows a measured value and clamps out-of-range input consistently', () => {
    const { container } = render(<Radial value={150} label="Coverage" />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Coverage: 100 percent')
    expect(container.textContent).toBe('100')
    expect(container.querySelectorAll('circle')).toHaveLength(2)
  })
  it('Sparkline: empty and all-zero data say "no data"; real data has a text alternative', () => {
    const { rerender } = render(<Sparkline values={[]} label="Trend" />)
    expect(screen.getByRole('img', { name: 'Trend: no data' })).toBeTruthy()
    rerender(<Sparkline values={[0, 0, 0]} label="Trend" />)
    expect(screen.getByRole('img', { name: 'Trend: no data' })).toBeTruthy()
    rerender(<Sparkline values={[1, 5, 3]} label="Trend" />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/3 points, minimum 1, maximum 5, latest 3/)
  })
  it('HBars: shows an empty message, or the numbers as text', () => {
    const { rerender } = render(<HBars rows={[]} empty="Nothing yet." />)
    expect(screen.getByText('Nothing yet.')).toBeTruthy()
    rerender(<HBars rows={[{ label: 'A', value: 0 }, { label: 'B', value: 0 }]} />)
    expect(screen.getByText('No data in this range.')).toBeTruthy()
    rerender(<HBars rows={[{ label: 'A', value: 30 }, { label: 'B', value: 90 }]} />)
    expect(screen.getByText('90 min')).toBeTruthy()
  })
  it('Donut: empty total renders an empty ring with a dash and a text description', () => {
    const { container } = render(<Donut parts={[{ label: 'Study', value: 0, color: '#fff' }]} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Distribution: no data')
    expect(container.querySelector('svg text')?.textContent).toBe('--')
  })
  it('Donut: percentages in the description add up from the data', () => {
    render(<Donut parts={[{ label: 'A', value: 25, color: '#111' }, { label: 'B', value: 75, color: '#222' }]} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Distribution: A 25 percent, B 75 percent')
  })
  it('CountdownRing exposes its children and handles zero and full progress', () => {
    render(<><CountdownRing progress={0} status="idle"><span>25:00</span></CountdownRing><CountdownRing progress={1} status="done"><span>00:00</span></CountdownRing></>)
    expect(screen.getByText('25:00')).toBeTruthy(); expect(screen.getByText('00:00')).toBeTruthy()
  })
  it('DayTimeline: empty day says so; a day with sessions lists them as text', () => {
    const { rerender } = render(<DayTimeline day="2026-12-01" sessions={[]} />)
    expect(screen.getByText('No sessions on this day.')).toBeTruthy()
    const base = new Date(2026, 11, 1, 10, 0).getTime()
    rerender(<DayTimeline day="2026-12-01" sessions={[{ id: 'x', subjectId: 's', activity: 'study', fcp: 'fact', type: 'countdown', start: base, end: base + 1800000, activeMs: 1800000, pausedMs: 0, plannedMs: null, status: 'completed', simulated: true }]} />)
    expect(screen.getByText(/10:00-10:30/)).toBeTruthy(); expect(screen.getByText('30 min')).toBeTruthy()
  })
})

const DAYS: HeatDay[] = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'].map((day, i) => ({ day, minutes: i * 20, sessions: i, rest: i === 5 }))
function Harness() { const [sel, setSel] = useState<string | null>(null); return <><Heatmap days={DAYS} selected={sel} onSelect={setSel} weeks={2} /><p data-testid="sel">{sel}</p></> }

describe('Heatmap', () => {
  it('describes every day in text, including planned rest, and has a single tab stop', () => {
    render(<Harness />)
    expect(screen.getByRole('button', { name: /Tue 1 Dec 2026: 0 minutes studied, 0 sessions/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Sun 6 Dec 2026.*planned rest day/ })).toBeTruthy()
    expect(screen.getAllByRole('button').filter((b) => b.tabIndex === 0)).toHaveLength(1)
  })
  it('moves with the arrow keys and selects on Enter/click', () => {
    render(<Harness />)
    const first = screen.getByRole('button', { name: /Tue 1 Dec/ })
    first.focus(); fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(screen.getByTestId('sel').textContent).toBe('2026-12-02')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Wed 2 Dec/ }))
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })           // +7 days
    expect(screen.getByTestId('sel').textContent).toBe('2026-12-08')
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })           // clamped at the end
    expect(screen.getByTestId('sel').textContent).toBe('2026-12-08')
    fireEvent.click(screen.getByRole('button', { name: /Thu 3 Dec/ }))
    expect(screen.getByTestId('sel').textContent).toBe('2026-12-03')
  })
})

describe('chart frames and Recharts charts', () => {
  it('ChartFrame: empty state, simulated label, summary text and data table alternative', () => {
    const { rerender } = render(<ChartFrame id="c" title="T" summary="Summary text" empty emptyText="Nothing here.">child</ChartFrame>)
    expect(screen.getByText('Nothing here.')).toBeTruthy(); expect(screen.queryByText('child')).toBeNull(); expect(screen.getByText('Simulated')).toBeTruthy()
    rerender(<ChartFrame id="c" title="T" summary="Summary text" table={{ columns: ['A'], rows: [[1]] }}>child</ChartFrame>)
    expect(screen.getByText('Summary text')).toBeTruthy(); expect(screen.getByText('View data as a table')).toBeTruthy()
  })
  it('charts show an empty state for no data and for all-zero data', () => {
    wrap(<><DailyArea id="a" data={[]} /><WeeklyStack id="b" data={dailyTotals([], '2026-12-01', '2026-12-07')} /><WeekdayBars id="c" data={[{ idx: 0, avg: 0 }]} /><EstActual id="d" data={[{ name: 'T', estimated: 10, actual: 0 }]} /><DonutChart id="e" title="D" parts={[{ name: 'x', value: 0, color: '#fff' }]} /></>)
    expect(screen.getAllByText(/No data in this range|No sessions linked/).length).toBe(5)
  })
  it('charts with data expose their numbers as an accessible table and mark themselves simulated', () => {
    wrap(<DailyArea id="a" data={dailyTotals([{ id: 'x', subjectId: 's', activity: 'study', fcp: null, type: 'countdown', start: new Date(2026, 11, 2, 9).getTime(), end: 0, activeMs: 40 * 60000, pausedMs: 0, plannedMs: null, status: 'completed', simulated: true }], '2026-12-01', '2026-12-03')} />)
    expect(screen.getByText('Simulated')).toBeTruthy()
    expect(screen.getByRole('table', { name: /Daily study time/ }).textContent).toContain('40')
  })
})
