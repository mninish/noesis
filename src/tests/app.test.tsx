import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'

const enter = () => { render(<App />); fireEvent.click(screen.getByRole('button', { name: /enter the sample workspace/i })) }
const pct = (id: string) => screen.getByTestId(id).textContent

describe('onboarding', () => {
  it('is account-free: no email or password field', () => {
    render(<App />)
    expect(document.querySelector('input[type=email], input[type=password]')).toBeNull()
    expect(screen.getAllByText(/SAMPLE DATA/i).length).toBeGreaterThan(0)
  })
  it('enters the workspace with a persistent sample-data banner', () => {
    enter()
    expect(screen.getByRole('note').textContent).toMatch(/NOT OFFICIAL MSBTE/)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/Welcome back/)
  })
})

describe('independence of academic work and self-study', () => {
  it('completing coursework changes academic progress but not self-study coverage', async () => {
    enter()
    const coverageBefore = pct('coverage'), academicBefore = pct('academic-completion')
    fireEvent.keyDown(window, { key: 'g' }); fireEvent.keyDown(window, { key: 'a' })
    fireEvent.click(await screen.findByRole('button', { name: /Micro-project/ }))
    fireEvent.change(await screen.findByLabelText('Work status'), { target: { value: 'work_completed' } })
    await screen.findByTestId('academic-completion-2')
    expect(pct('academic-completion-2')).not.toBe(academicBefore)
    expect(pct('coverage-2')).toBe(coverageBefore)
  })
})

describe('keyboard interactions', () => {
  it('opens the palette with Ctrl+K and closes it with Escape', async () => {
    enter()
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const dialog = await screen.findByRole('dialog', { name: /command palette/i })
    expect(within(dialog).getByRole('combobox')).toBeTruthy()
    fireEvent.keyDown(within(dialog).getByRole('combobox'), { key: 'Escape' })
    await new Promise((r) => setTimeout(r, 400))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('navigates with the g-then-letter sequence', () => {
    enter()
    fireEvent.keyDown(window, { key: 'g' })
    fireEvent.keyDown(window, { key: 'a' })
    expect(window.location.hash).toBe('#/academic')
  })
  it('toggles focus mode with f and exits with Escape', async () => {
    enter()
    fireEvent.keyDown(window, { key: 'f' })
    expect(await screen.findByText(/Focus mode/)).toBeTruthy()
    fireEvent.keyDown(window, { key: 'Escape' })
    await new Promise((r) => setTimeout(r, 500))
    expect(screen.queryByText(/Focus mode/)).toBeNull()
  })
  it('Active Recall: Space reveals the answer, then a rating advances the queue', async () => {
    enter()
    fireEvent.keyDown(window, { key: 'g' }); fireEvent.keyDown(window, { key: 'r' })
    expect(await screen.findByText(/6 due/)).toBeTruthy()
    fireEvent.keyDown(window, { key: ' ' })
    expect(await screen.findByText('Answer')).toBeTruthy()
    fireEvent.keyDown(window, { key: '3' })
    expect(await screen.findByText(/5 due/)).toBeTruthy()
  })
})

describe('simulated states', () => {
  it('shows an error state with a retry action', async () => {
    enter()
    await new Promise((r) => setTimeout(r, 100)) // let the hashchange from entering the workspace settle
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    await screen.findByRole('combobox')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'error' } })
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    expect((await screen.findByRole('alert')).textContent).toMatch(/could not load/)
  })
})
