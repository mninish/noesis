import { afterEach } from 'vitest'
import { cleanup, configure } from '@testing-library/react'

// The first test that opens Chronos compiles its lazy chunk (Recharts), which can be slow on a busy machine.
configure({ asyncUtilTimeout: 8000 })

declare global { interface Window { __vw: number } }
window.__vw = 1440 // simulated viewport width; tests may lower it to exercise the drawer layout

// jsdom lacks matchMedia and scrollIntoView, which the app and motion use.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query)
    return { matches: min ? window.__vw >= Number(min[1]) : false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false, onchange: null }
  },
})
Element.prototype.scrollIntoView = () => {}
window.scrollTo = () => {}
afterEach(() => { cleanup(); window.__vw = 1440; history.replaceState(null, '', '#') }) // replaceState does not fire hashchange into the next test

// Recharts' ResponsiveContainer needs ResizeObserver, which jsdom lacks.
class RO { observe() {} unobserve() {} disconnect() {} }
;(globalThis as unknown as { ResizeObserver: typeof RO }).ResizeObserver = RO
