import { useState } from 'react'
import { motion } from 'motion/react'
import { useApp } from '../app/store'
import { Button, Tag } from '../design-system/ui'
import { ELECTIVES, SAMPLE_LABEL } from '../fixtures/sample'
import { D, EASE } from '../app/motion'

export function Onboarding() {
  const { dispatch, go } = useApp()
  const [name, setName] = useState('')
  const [elective, setElective] = useState(ELECTIVES[0])
  const [minutes, setMinutes] = useState(60)
  const field = 'mt-2 w-full rounded-sm border border-edge bg-surface px-3 py-2.5 text-ink'
  return (
    <div className="min-h-screen md:grid md:grid-cols-12">
      <a className="skip" href="#main">Skip to content</a>
      <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: D.workspace, ease: EASE }}
        className="flex flex-col justify-between border-b border-line p-8 md:col-span-7 md:border-b-0 md:border-r md:p-16">
        <p className="eyebrow">NOESIS &middot; Eclipse</p>
        <div className="my-16">
          <h1 className="display break-words text-[clamp(2.5rem,7.2vw,8rem)]">The Art of Understanding</h1>
          <p className="mt-6 max-w-md text-muted">Proposed tagline; brand clearance is pending. A calm place to see a subject clearly, study it honestly and keep coursework apart from learning.</p>
        </div>
        <Tag tone="academic">{SAMPLE_LABEL}</Tag>
      </motion.header>
      <main id="main" className="p-8 md:col-span-5 md:p-16">
        <h2 className="display text-4xl">Begin</h2>
        <p className="mt-2 text-sm text-muted">No account, email or password. In this prototype nothing is saved at all; a reload starts again.</p>
        <form className="mt-10 space-y-7" onSubmit={(e) => { e.preventDefault(); dispatch({ t: 'onboard', profile: { name: name.trim(), elective, minutes } }); go('overview') }}>
          <label className="block text-sm">Display name <span className="text-muted">(optional)</span>
            <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </label>
          <div className="text-sm"><p>Programme and semester</p>
            <p className="mt-2 border border-line px-3 py-2.5 text-muted">Computer Engineering, Semester 6 (fixed)</p></div>
          <fieldset><legend className="text-sm">Elective</legend>
            {ELECTIVES.map((e) => (
              <label key={e} className="mt-2 flex items-center gap-3 border border-line px-3 py-2.5 text-sm has-[:checked]:border-accent">
                <input type="radio" name="elective" checked={elective === e} onChange={() => setElective(e)} className="accent-[#c5af89]" />{e}
              </label>))}
            <p className="mt-2 text-xs text-muted">Enrollment rules are not verified here and are not enforced.</p>
          </fieldset>
          <label className="block text-sm">Study time on a typical day
            <select className={field} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {[30, 60, 90, 120].map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </select>
          </label>
          <p className="border-l-2 border-accent pl-3 text-xs text-muted">Local-storage notice: the finished product keeps your data in this browser only, so back it up. This prototype stores nothing.</p>
          <Button type="submit" variant="solid" className="w-full">Enter the sample workspace</Button>
        </form>
      </main>
    </div>
  )
}
