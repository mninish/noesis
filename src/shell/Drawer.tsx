import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { D, EASE } from '../app/motion'
import { Icon } from '../design-system/ui'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Modal drawer with a focus trap, Escape to close and focus return. */
export function Drawer({ open, side, label, onClose, children }: { open: boolean; side: 'left' | 'right'; label: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    return () => prev?.focus()
  }, [open])
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
    if (e.key !== 'Tab') return
    const f = Array.from(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
    if (!f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }
  const x = side === 'left' ? '-100%' : '100%'
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: D.sidebar }}>
          <div aria-hidden className="absolute inset-0 bg-canvas/70" onClick={onClose} />
          <motion.div ref={box} role="dialog" aria-modal="true" aria-label={label} onKeyDown={onKey}
            className={`absolute inset-y-0 ${side === 'left' ? 'left-0 border-r' : 'right-0 border-l'} flex w-[min(20rem,88vw)] flex-col border-line bg-canvas`}
            initial={{ x }} animate={{ x: 0 }} exit={{ x }} transition={{ duration: D.sidebar, ease: EASE }}>
            <div className="flex items-center justify-between border-b border-line px-4 py-2"><p className="eyebrow">{label}</p>
              <button type="button" aria-label={`Close ${label}`} onClick={onClose} className="grid h-9 w-9 place-items-center text-muted hover:text-ink"><Icon name="close" /></button></div>
            <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>)}
    </AnimatePresence>
  )
}
