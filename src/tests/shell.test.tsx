import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'

const enter = async () => { render(<App />); fireEvent.click(screen.getByRole('button', { name: /enter the sample workspace/i })); await settle(150) }
const settle = (ms = 450) => act(async () => { await new Promise((r) => setTimeout(r, ms)) })
const go = async (k: string) => { fireEvent.keyDown(window, { key: 'g' }); fireEvent.keyDown(window, { key: k }); await settle() }
const density = () => document.querySelector('.ws')?.getAttribute('data-density')

describe('persistent shell', () => {
  it('renders toolbar, breadcrumb, primary nav, workspace and inspector as separate landmarks', async () => {
    await enter()
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeTruthy()
    expect(screen.getByRole('main', { name: 'Workspace' })).toBeTruthy()
    expect(screen.getByRole('complementary', { name: 'Inspector' })).toBeTruthy()
  })
  it('collapses and expands the navigation, and keeps the subject hierarchy expandable', async () => {
    await enter()
    const tree = screen.getByRole('navigation', { name: 'Subject hierarchy' })
    const unit2 = within(tree).getByRole('button', { name: /Talking to a server/ })
    expect(unit2.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(unit2)
    expect(unit2.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Collapse navigation' }))
    await settle()
    expect(screen.queryByRole('navigation', { name: 'Subject hierarchy' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeTruthy()
  })
  it('hides and shows the inspector', async () => {
    await enter()
    fireEvent.click(screen.getByRole('button', { name: 'Hide inspector' }))
    await settle()
    expect(screen.queryByRole('complementary', { name: 'Inspector' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Show inspector' }))
    await settle()
    expect(screen.getByRole('complementary', { name: 'Inspector' })).toBeTruthy()
  })
  it('uses drawers instead of docked panels on a narrow screen, and Escape closes with focus returned', async () => {
    window.__vw = 360
    await enter()
    expect(screen.queryByRole('navigation', { name: 'Primary' })).toBeNull()
    const open = screen.getByRole('button', { name: 'Open navigation' })
    open.focus(); fireEvent.click(open)
    const dlg = await screen.findByRole('dialog', { name: 'Navigation' })
    expect(within(dlg).getByRole('button', { name: /Academic Work/ })).toBeTruthy()
    fireEvent.keyDown(dlg, { key: 'Escape' })
    await settle()
    expect(screen.queryByRole('dialog', { name: 'Navigation' })).toBeNull()
    expect(document.activeElement).toBe(open)
  })
})

describe('density modes', () => {
  it('uses a different default per workspace and supports a manual override that can be reset', async () => {
    await enter()
    expect(density()).toBe('compact')
    await go('d'); expect(density()).toBe('immersive')
    await go('p'); expect(density()).toBe('comfortable')
    const group = screen.getByRole('group', { name: 'Layout density' })
    fireEvent.click(within(group).getByRole('button', { name: 'Immersive' }))
    expect(density()).toBe('immersive')
    fireEvent.click(screen.getByRole('button', { name: /Reset density/ }))
    expect(density()).toBe('comfortable')
  })
  it('keeps an override when leaving and returning to a workspace', async () => {
    await enter()
    fireEvent.click(within(screen.getByRole('group', { name: 'Layout density' })).getByRole('button', { name: 'Immersive' }))
    await go('a'); expect(density()).toBe('compact')
    await go('o'); expect(density()).toBe('immersive')
  })
})

describe('shared inspector', () => {
  it('follows the selection: topic in Curriculum, task in Academic Work', async () => {
    await enter()
    await go('c')
    const insp = screen.getByRole('complementary', { name: 'Inspector' })
    expect(within(insp).getByText('Selected topic')).toBeTruthy()
    const tree = screen.getByRole('navigation', { name: 'Curriculum tree' })
    fireEvent.click(within(tree).getByRole('button', { name: /Talking to a server/ }))
    fireEvent.click(within(tree).getByRole('button', { name: /Fetching data/ }))
    expect(within(insp).getByRole('heading', { name: 'Fetching data' })).toBeTruthy()
    await go('a')
    expect(within(insp).getByText('No task selected')).toBeTruthy()
    fireEvent.click(await screen.findByRole('button', { name: /Presentation/ }))
    expect(within(insp).getByRole('heading', { name: /Presentation/ })).toBeTruthy()
  })
})

describe('workspace state is preserved while navigating', () => {
  it('keeps explorer search and FCP filter, and the practice hint count', async () => {
    await enter()
    await go('c')
    fireEvent.change(screen.getByPlaceholderText('Search topics'), { target: { value: 'events' } })
    fireEvent.click(screen.getByRole('button', { name: 'Fact' }))
    await go('p')
    fireEvent.click(screen.getByRole('button', { name: /Reveal hint 1 of 3/ }))
    await go('c')
    expect((screen.getByPlaceholderText('Search topics') as HTMLInputElement).value).toBe('events')
    expect(screen.getByRole('button', { name: 'Fact' }).getAttribute('aria-pressed')).toBe('true')
    await go('p')
    expect(screen.getByText('Hint 1')).toBeTruthy()
  })
})

describe('Command Center', () => {
  it('shows unassessed proficiency, never zero, and labels self-reported evidence', async () => {
    await enter()
    expect(screen.getByTestId('practical').textContent).toBe('Unassessed')
    expect(screen.getByTestId('concepts').textContent).toBe('Unassessed')
    expect(screen.getByText(/Self-reported 50%/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Revision queue' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Upcoming deadlines' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /FCP distribution/ })).toBeTruthy()
  })
  it('self-study metrics change from Active Recall, academic ones do not', async () => {
    await enter()
    const acad = screen.getByTestId('academic-completion').textContent
    const retention = screen.getByTestId('retention').textContent
    await go('r')
    fireEvent.keyDown(window, { key: ' ' }); await settle()
    fireEvent.keyDown(window, { key: '1' }) // c1 -> Again -> 0% assessed, so retention changes
    await go('o')
    expect(screen.getByTestId('retention').textContent).not.toBe(retention)
    expect(screen.getByTestId('academic-completion').textContent).toBe(acad)
  })
})

describe('Curriculum Explorer', () => {
  it('collapses units, filters by search and FCP, and reports an empty result', async () => {
    await enter(); await go('c')
    const unit1 = within(screen.getByRole('navigation', { name: 'Curriculum tree' })).getByRole('button', { name: /Pages that respond/ })
    expect(unit1.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(unit1)
    expect(unit1.getAttribute('aria-expanded')).toBe('false')
    fireEvent.change(screen.getByPlaceholderText('Search topics'), { target: { value: 'zzzz' } })
    expect(screen.getByText(/No topics match/)).toBeTruthy()
  })
})

describe('Deep Learning', () => {
  it('moves between items with Previous/Next and switches resource tabs', async () => {
    await enter(); await go('d')
    const h1 = () => screen.getByRole('heading', { level: 1 }).textContent
    const first = h1()
    fireEvent.click(screen.getByRole('button', { name: 'Next learning item' })); await settle()
    expect(h1()).not.toBe(first)
    fireEvent.keyDown(window, { key: '[' }); await settle()
    expect(h1()).toBe(first)
    fireEvent.click(screen.getByRole('tab', { name: 'Slides preview' }))
    expect(screen.getByText(/Simulated preview/)).toBeTruthy()
  })
})

describe('Active Recall session', () => {
  it('shows progress, then a completion summary after the last card', { timeout: 30000 }, async () => {
    await enter(); await go('r')
    for (let i = 0; i < 6; i++) { fireEvent.keyDown(window, { key: ' ' }); await settle(200); fireEvent.keyDown(window, { key: '3' }); await settle(200) }
    expect(await screen.findByText('Queue clear.')).toBeTruthy()
    expect(screen.getByText(/simulated labels/i)).toBeTruthy()
  })
})

describe('Practice', () => {
  it('reveals hints one at a time and supports numeric exercises', async () => {
    await enter(); await go('p')
    expect(screen.queryByText('Hint 1')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Reveal hint 1 of 3/ }))
    fireEvent.click(screen.getByRole('button', { name: /Reveal hint 2 of 3/ }))
    expect(screen.getByText('Hint 2')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Fetch|Trace the order/ }))
    fireEvent.change(screen.getByLabelText('Your answer in ms'), { target: { value: '1000' } })
    expect(screen.getByText('Matches the worked answer.')).toBeTruthy()
  })
})

describe('Academic Management', () => {
  it('shows the same records in table and board views and filters them', async () => {
    await enter(); await go('a')
    expect(screen.getAllByRole('row').length).toBe(6) // header + 5 tasks
    fireEvent.click(screen.getByRole('button', { name: 'Board' }))
    expect(screen.getAllByRole('button', { name: /Assignment 1|Practical journal|Micro-project|Presentation|Capstone/ }).length).toBe(5)
    fireEvent.click(screen.getByRole('button', { name: 'Table' }))
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Assignment' } })
    expect(screen.getAllByRole('row').length).toBe(2)
  })
  it('changing a work status never changes self-study proficiency or evidence', async () => {
    await enter()
    const concepts = screen.getByTestId('concepts').textContent, ev = screen.getByTestId('evidence').textContent
    await go('a')
    fireEvent.click(await screen.findByRole('button', { name: /Assignment 1/ }))
    fireEvent.change(await screen.findByLabelText('Work status'), { target: { value: 'work_completed' } })
    await go('o')
    expect(screen.getByTestId('concepts').textContent).toBe(concepts)
    expect(screen.getByTestId('evidence').textContent).toBe(ev)
  })
})
