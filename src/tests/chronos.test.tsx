import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'

// Fake only Date and the interval timer. Everything else (promises, setTimeout, animation frames) stays real so lazy loading and transitions still work.
const T0 = new Date(2026, 11, 19, 10, 0, 0).getTime()
const fake = () => { vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] }); vi.setSystemTime(T0) }
afterEach(() => { vi.useRealTimers() })
const real = (ms = 350) => act(async () => { await new Promise((r) => setTimeout(r, ms)) })
const advance = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const enter = async () => { render(<App />); fireEvent.click(screen.getByRole('button', { name: /enter the sample workspace/i })); await real(150) }
const key = async (k: string) => { fireEvent.keyDown(window, { key: 'g' }); fireEvent.keyDown(window, { key: k }); await real() }
const tab = async (name: string) => { fireEvent.click(await screen.findByRole('tab', { name })); await real() }
const clockTexts = () => screen.getAllByRole('timer').map((e) => e.textContent)
const metrics = () => ['coverage', 'evidence', 'retention', 'concepts', 'practical', 'academic-completion'].map((id) => screen.getByTestId(id).textContent)
const mini = () => document.querySelector<HTMLElement>('[data-mini-timer]')!
const click = (n: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: n }))

describe('Chronos navigation', () => {
  it('opens from the sidebar shortcut and lists its seven views', async () => {
    await enter(); await key('t')
    const tabs = await screen.findAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(['Overview', 'Timer', 'Stopwatch', 'Focus Sessions', 'The Interlude', 'Study Rhythm', 'Session History'])
    expect(screen.getAllByText(/SIMULATED HISTORY/).length).toBeGreaterThan(0)
  })
  it('navigates between views with arrow keys and updates the address hash', async () => {
    await enter(); await key('t')
    const first = await screen.findByRole('tab', { name: 'Overview' })
    first.focus(); fireEvent.keyDown(first, { key: 'ArrowRight' }); await real()
    expect(window.location.hash).toBe('#/chronos/timer')
    expect(screen.getByRole('tab', { name: 'Timer' }).getAttribute('aria-selected')).toBe('true')
  })
})

describe('countdown timers: accuracy, pause and resume', () => {
  it('counts down from timestamps, freezes while paused and continues exactly', async () => {
    await enter(); await key('t'); await tab('Timer'); fake()
    click('Add timer'); click(/^Start Timer/)
    await advance(60_000)
    expect(clockTexts().every((t) => t === '24:00')).toBe(true)            // card ring and toolbar mini timer agree
    click(/^Pause Timer/); await advance(120_000)
    expect(clockTexts().every((t) => t === '24:00')).toBe(true)            // frozen while paused
    click(/^Resume Timer/); await advance(30_000)
    expect(clockTexts().every((t) => t === '23:30')).toBe(true)
  })
  it('keeps correct time after a long gap between ticks (throttled tab)', async () => {
    await enter(); await key('t'); await tab('Timer'); fake()
    click('Add timer'); click(/^Start Timer/)
    vi.setSystemTime(T0 + 10 * 60_000)             // ten minutes pass with no ticks at all
    await advance(250)
    expect(clockTexts().every((t) => t === '15:00')).toBe(true)
  })
  it('completes, announces once, and offers a restart', async () => {
    await enter(); await key('t'); await tab('Timer')
    fireEvent.change(screen.getByLabelText('Minutes'), { target: { value: '0' } }); fireEvent.change(screen.getByLabelText('Seconds'), { target: { value: '5' } })
    fake(); click('Add timer'); click(/^Start Timer/)
    await advance(6_000)
    expect(screen.getByText(/Complete\. Time for a pause/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /^Restart Timer/ })).toBeTruthy()
    expect(screen.getAllByText('Timer finished').length).toBe(1)           // one toast, not one per tick
    await advance(5_000)
    expect(screen.getAllByText('Timer finished').length).toBe(1)
  })
  it('runs several timers at once and shows presets, compact view and removal', async () => {
    await enter(); await key('t'); await tab('Timer'); fake()
    fireEvent.click(screen.getByRole('button', { name: /Pomodoro focus 25 min/ })); fireEvent.click(screen.getByRole('button', { name: /Quick recall 10 min/ }))
    expect(screen.getByRole('button', { name: /^Start Pomodoro focus/ })).toBeTruthy(); expect(screen.getByRole('button', { name: /^Start Quick recall/ })).toBeTruthy()
    click(/^Start Pomodoro focus/); click(/^Start Quick recall/); await advance(30_000)
    expect(clockTexts()).toEqual(expect.arrayContaining(['24:30', '09:30']))
    fireEvent.click(screen.getAllByRole('button', { name: /^Compact/ })[0])
    click(/^Remove Quick recall/)
    expect(screen.queryByRole('button', { name: /^Start Quick recall/ })).toBeNull()
  })
})

describe('the global mini timer', () => {
  it('stays visible and keeps counting while you navigate between workspaces', async () => {
    await enter(); await key('t'); await tab('Timer'); fake()
    click('Add timer'); click(/^Start Timer/); await advance(30_000)
    await key('a') // navigate to Academic Work
    expect(await screen.findByRole('heading', { name: 'Coursework' })).toBeTruthy()
    expect(screen.getAllByRole('timer')).toHaveLength(1)
    expect(clockTexts()[0]).toBe('24:30')
    await advance(60_000)
    expect(clockTexts()[0]).toBe('23:30')
  })
  it('expands to pause, resume and open Chronos', async () => {
    await enter(); await key('t'); await tab('Timer'); fake()
    click('Add timer'); click(/^Start Timer/); await advance(10_000); await key('d')
    fireEvent.click(mini())
    const panel = screen.getByRole('region', { name: 'Timer panel' })
    fireEvent.click(within(panel).getByRole('button', { name: 'Pause' })); await advance(60_000)
    expect(clockTexts().every((t) => t === '24:50')).toBe(true)
    expect(within(panel).getByRole('button', { name: 'Resume' })).toBeTruthy()
    fireEvent.click(within(panel).getByRole('button', { name: 'Expand in Chronos' })); await real()
    expect(window.location.hash).toBe('#/chronos/timer')
  })
  it('idle mini timer offers quick starts', async () => {
    await enter()
    fireEvent.click(screen.getByRole('button', { name: 'Timer. Open timer panel' }))
    expect(screen.getByText('No clock running')).toBeTruthy()
    fireEvent.keyDown(screen.getByRole('region', { name: 'Timer panel' }), { key: 'Escape' }); await real()
    expect(screen.queryByRole('region', { name: 'Timer panel' })).toBeNull()
  })
  it('shows an optional floating timer outside Chronos', async () => {
    await enter(); await key('t'); await tab('Timer'); fake()
    fireEvent.click(screen.getByLabelText(/Show floating timer outside Chronos/)); click('Add timer'); click(/^Start Timer/)
    expect(screen.queryByRole('region', { name: 'Floating timer' })).toBeNull()   // not shown inside Chronos
    await key('r')
    expect(screen.getByRole('region', { name: 'Floating timer' })).toBeTruthy()
  })
})

describe('stopwatch', () => {
  it('measures elapsed time, records laps, and saves a session summary and history record', async () => {
    await enter(); await key('t'); await tab('Stopwatch'); fake()
    click('Start'); await advance(61_000); click('Lap'); await advance(29_000)
    click('Pause'); await advance(600_000); click('Resume'); await advance(10_000)
    click('End and save session'); await real(50)
    expect(screen.getByText('Session summary')).toBeTruthy()
    expect(screen.getByText('2 min')).toBeTruthy()                                       // 61 + 29 + 10 s of active time
    expect(screen.getByText('10 min')).toBeTruthy()                                      // the 10 minutes paused are reported separately
    expect(screen.getByText(/does not change curriculum coverage/)).toBeTruthy()
    await tab('Session History')
    fireEvent.change(screen.getByLabelText('Session type'), { target: { value: 'stopwatch' } }); await real(50)
    expect(screen.getAllByText('this tab').length).toBe(1)
  })
  it('shows an empty laps message and resets cleanly', async () => {
    await enter(); await key('t'); await tab('Stopwatch'); fake()
    expect(screen.getByText(/No laps yet/)).toBeTruthy()
    click('Start'); await advance(5_000); click('Reset')
    expect(screen.getByRole('timer').textContent).toContain('00:00')
  })
})

describe('focus sessions', () => {
  it('starts distraction-free focus mode, supports pause and resume, and ends with a summary', async () => {
    await enter(); await key('t'); await tab('Focus Sessions')
    fireEvent.change(screen.getByLabelText('Session intention (optional)'), { target: { value: 'Finish validation' } })
    fake(); click('Begin focus session'); await real(450)
    expect(screen.getByText(/Focus mode/)).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Active focus session' })).toBeTruthy()
    await advance(5 * 60_000)
    expect(clockTexts().every((t) => t === '20:00')).toBe(true)
    click('Pause'); await advance(3 * 60_000)
    expect(clockTexts().every((t) => t === '20:00')).toBe(true)
    click('Resume'); await advance(60_000)
    click('End session'); await real(700)
    expect(screen.getByText('Session ended.')).toBeTruthy()
    expect(screen.getByText('Intention: Finish validation')).toBeTruthy()
    expect(screen.getByText('Ended early')).toBeTruthy()
  })
  it('never changes mastery, coverage, evidence or academic completion', async () => {
    await enter()
    const before = metrics()
    await key('t'); await tab('Focus Sessions')
    fake(); click('Begin focus session'); await real(450); await advance(25 * 60_000 + 1_000); await real(50)
    // block complete, no break chosen: finish the session
    fireEvent.click(screen.getByRole('button', { name: /Finish without a break|Skip break/ })); await real(700)
    expect(screen.getByText('Well done.')).toBeTruthy()
    fireEvent.keyDown(window, { key: 'Escape' }); await key('o')
    expect(metrics()).toEqual(before)
  })
  it('configures subject, unit, topic, item and category, and records the link', async () => {
    await enter(); await key('t'); await tab('Focus Sessions')
    fireEvent.change(screen.getByLabelText('Unit'), { target: { value: 'u1' } })
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 't3' } })
    fireEvent.change(screen.getByLabelText('Learning item'), { target: { value: 'i9' } })
    fireEvent.change(screen.getByLabelText('Activity'), { target: { value: 'academic' } })
    expect(screen.getByLabelText('Academic work category')).toBeTruthy()
    fake(); click('Begin focus session'); await real(450); await advance(60_000)
    expect(screen.getByText(/Validate a sign-up form/)).toBeTruthy()
  })
  it('a fictional subject without structure disables unit, topic and item', async () => {
    await enter(); await key('t'); await tab('Focus Sessions')
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'sample-s102' } })
    expect((screen.getByLabelText('Unit') as HTMLSelectElement).disabled).toBe(true)
    expect(screen.getByText(/no unit, topic or item structure/)).toBeTruthy()
  })
  it('pomodoro offers a break after each block', async () => {
    await enter(); await key('t'); await tab('Focus Sessions')
    fireEvent.click(screen.getByRole('radio', { name: 'Pomodoro-style' })); await real(50)
    fake(); click('Begin focus session'); await real(450); await advance(25 * 60_000 + 1_000)
    expect(screen.getByText('Block complete.')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Enter The Interlude \(5 min\)/ })).toBeTruthy()
  })
})

describe('The Interlude and Café Noesis', () => {
  const open = async () => { fireEvent.keyDown(window, { key: 'k', ctrlKey: true }); const box = await screen.findByRole('combobox'); fireEvent.change(box, { target: { value: 'Enter The Interlude' } }); fireEvent.keyDown(box, { key: 'Enter' }); return screen.findByRole('dialog', { name: 'The Interlude' }) }
  it('opens above the workspace, makes it inert, runs a break and records rest', async () => {
    await enter(); await real(200)
    const dlg = await open()
    expect(within(dlg).getByText('Between chapters.')).toBeTruthy()
    expect(within(dlg).getByText(/Even a curious mind deserves a quiet moment/)).toBeTruthy()
    expect(document.querySelector('[inert]')).toBeTruthy()
    fake(); fireEvent.click(within(dlg).getByRole('button', { name: 'Begin 10 minute break' })); await advance(60_000)
    expect(within(dlg).getAllByRole('timer')[0].textContent).toBe('09:00')
    await advance(9 * 60_000 + 1_000)
    expect(within(dlg).getByText('Welcome back.')).toBeTruthy()
    expect(within(dlg).getByText(/Study with intention. Rest without guilt./)).toBeTruthy()
    fireEvent.click(within(dlg).getByRole('button', { name: 'Return to study' })); await real(900)
    expect(screen.queryByRole('dialog', { name: 'The Interlude' })).toBeNull()
    expect(document.querySelector('[inert]')).toBeNull()
    await tab('Session History'); fireEvent.change(screen.getByLabelText('Session type'), { target: { value: 'break' } }); await real(50)
    expect(screen.getAllByText('this tab').length).toBe(1)
  })
  it('Escape returns to study and the sound controls are labelled placeholders', async () => {
    await enter(); await real(200)
    const dlg = await open()
    expect(within(dlg).getByText(/placeholders\. No audio is played/)).toBeTruthy()
    fireEvent.click(within(dlg).getByRole('button', { name: 'Rain' })); expect(within(dlg).getByRole('button', { name: 'Rain' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.keyDown(dlg, { key: 'Escape' }); await real(900)
    expect(screen.queryByRole('dialog', { name: 'The Interlude' })).toBeNull()
  })
  it('keeps an optional beverage journal with no totals, targets, streaks or scoring', async () => {
    await enter(); await real(200)
    const dlg = await open()
    const journal = within(dlg).getByText(/Café Noesis/).closest('details')!
    fireEvent.click(within(dlg).getByText(/Café Noesis/))
    fireEvent.change(within(journal).getByLabelText(/Note/), { target: { value: 'ginger' } })
    fireEvent.click(within(journal).getByRole('button', { name: '+ Tea' }))
    const list = within(journal).getByRole('list', { name: 'Journal entries' })
    expect(within(list).getByText('Tea')).toBeTruthy(); expect(within(list).getByText('ginger')).toBeTruthy()
    expect(journal.textContent).not.toMatch(/streak|score|reward|calorie|caffeine|healthy|\b\d+\s*(drinks?|cups?|glasses?|entries)\b/i)   // no tallies, scoring or health claims
    fireEvent.click(within(list).getByRole('button', { name: 'Remove Tea entry' }))
    expect(within(journal).queryByRole('list', { name: 'Journal entries' })).toBeNull()
  })
  it('quiet mode hides academic and proficiency metrics', async () => {
    await enter(); await real(200)
    const dlg = await open()
    fireEvent.click(within(dlg).getByRole('checkbox', { name: /Quiet mode/ }))
    fireEvent.keyDown(dlg, { key: 'Escape' }); await real(900); await key('o')
    expect(screen.queryByTestId('coverage')).toBeNull(); expect(screen.queryByTestId('academic-completion')).toBeNull()
    expect(screen.getByText(/Academic and proficiency metrics are hidden/)).toBeTruthy()
  })
})

describe('Study Rhythm', () => {
  it('shows an accessible heatmap, lets you mark planned rest days, and the streak is optional', async () => {
    await enter(); await key('t'); await tab('Study Rhythm')
    const grid = screen.getByRole('group', { name: /Study activity calendar/ })
    const cells = within(grid).getAllByRole('button')
    expect(cells.length).toBeGreaterThan(70)
    expect(screen.getByText(/Rest days never break it|Planned rest days never break it/)).toBeTruthy()
    fireEvent.click(cells[cells.length - 1])
    const markName = /^(Mark as|Unmark) planned rest day$/
    const mark = screen.getByRole('button', { name: markName }); const was = mark.getAttribute('aria-pressed')
    fireEvent.click(mark); expect(screen.getByRole('button', { name: markName }).getAttribute('aria-pressed')).not.toBe(was)
    fireEvent.click(screen.getByRole('button', { name: 'Hide' }))
    expect(screen.getByText(/Hidden\. Nothing is lost/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show' })).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/leaderboard|don't break|lose your streak|you missed/i)
  })
})

describe('Session History', () => {
  it('filters by subject, type and activity, reports counts, and inspects a session', async () => {
    await enter(); await key('t'); await tab('Session History')
    const all = screen.getByText(/sessions, /).textContent
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'sample-s103' } }); await real(50)
    expect(screen.getByText(/sessions, /).textContent).not.toBe(all)
    const rows = screen.getAllByRole('row').length - 1
    fireEvent.change(screen.getByLabelText('Activity'), { target: { value: 'rest' } }); fireEvent.change(screen.getByLabelText('Session type'), { target: { value: 'countdown' } }); await real(50)
    expect(screen.getByText('No sessions match these filters.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' })); await real(50)
    expect(screen.getAllByRole('row').length - 1).toBeGreaterThan(rows)
    fireEvent.click(screen.getAllByRole('button', { name: /^S-\d{4}$/ })[0])
    const insp = screen.getByRole('complementary', { name: 'Inspector' })
    expect(within(insp).getByText(/Session \(simulated record\)/)).toBeTruthy()
    expect(within(insp).getByText(/does not change coverage, proficiency or academic completion/)).toBeTruthy()
  })
})

describe('Command Center and shell integration', () => {
  it('keeps all earlier metrics and adds simulated time panels', async () => {
    await enter()
    expect(screen.getByRole('heading', { name: 'Time invested' })).toBeTruthy()
    expect(screen.getByText('Simulated history')).toBeTruthy()
    expect(screen.getByTestId('practical').textContent).toBe('Unassessed')
  })
  it('exposes Chronos actions in the command palette and respects reduced motion', async () => {
    await enter(); await real(200)
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const box = await screen.findByRole('combobox')
    fireEvent.change(box, { target: { value: 'Chronos' } })
    expect(screen.getAllByRole('option').length).toBeGreaterThanOrEqual(6)
    fireEvent.change(box, { target: { value: 'reduced motion' } }); fireEvent.keyDown(box, { key: 'Enter' })
    expect(document.documentElement.dataset.reduced).toBe('true')
  })
  it('does not let single-key shortcuts fire while The Interlude is open', async () => {
    await enter(); await real(200)
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true }); const box = await screen.findByRole('combobox'); fireEvent.change(box, { target: { value: 'Enter The Interlude' } }); fireEvent.keyDown(box, { key: 'Enter' })
    await screen.findByRole('dialog', { name: 'The Interlude' }); const hash = window.location.hash
    fireEvent.keyDown(window, { key: 'g' }); fireEvent.keyDown(window, { key: 'a' }); fireEvent.keyDown(window, { key: 'f' })
    expect(window.location.hash).toBe(hash)
  })
})
