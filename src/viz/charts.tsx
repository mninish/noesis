// Recharts-based charts. This module is lazy-loaded with the Chronos workspace so the main bundle stays small.
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '../app/store'
import { ChartFrame } from './ChartFrame'
import { ACT, ACT_LABEL, AXIS, GRID } from './palette'
import type { DayTotals } from '../domain/analytics'
import { shortDay } from '../domain/time'

const tip = { contentStyle: { background: '#201e1a', border: '1px solid #8a8274', borderRadius: 2, color: '#f0ebe2', fontSize: 12 }, labelStyle: { color: '#f0ebe2' }, itemStyle: { color: '#f0ebe2' }, cursor: { fill: 'rgba(197,175,137,0.12)' } }
const tick = { fill: AXIS, fontSize: 11 }
const H = 200
const r1 = (n: number) => Math.round(n)
const useAnim = () => !useApp().state.reduced

export function DailyArea({ id, data, title = 'Daily study time' }: { id: string; data: DayTotals[]; title?: string }) {
  const anim = useAnim(), total = data.reduce((s, d) => s + d.total, 0)
  const rows = data.map((d) => ({ day: shortDay(d.day), study: r1(d.study + d.revision), academic: r1(d.academic) }))
  return (
    <ChartFrame id={id} title={`${title} (minutes)`} empty={data.length === 0 || total === 0} summary={`${title}: ${data.length} days, ${r1(total)} minutes of study and academic work in total, simulated.`}
      table={{ columns: ['Day', 'Self-study (min)', 'Academic (min)'], rows: rows.map((r) => [r.day, r.study, r.academic]) }}>
      <div style={{ height: H }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height: H }}>
        <AreaChart data={rows} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="day" tick={tick} interval="preserveStartEnd" minTickGap={28} stroke={GRID} /><YAxis tick={tick} stroke={GRID} />
          <Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="study" name={`${ACT_LABEL.study} + revision`} stackId="1" stroke={ACT.study} fill={ACT.study} fillOpacity={0.35} isAnimationActive={anim} animationDuration={500} />
          <Area type="monotone" dataKey="academic" name={ACT_LABEL.academic} stackId="1" stroke={ACT.academic} fill={ACT.academic} fillOpacity={0.35} isAnimationActive={anim} animationDuration={500} />
        </AreaChart></ResponsiveContainer></div>
    </ChartFrame>
  )
}

export function WeeklyStack({ id, data, title = 'Weekly study investment' }: { id: string; data: DayTotals[]; title?: string }) {
  const anim = useAnim(), total = data.reduce((s, d) => s + d.total, 0)
  const rows = data.map((d) => ({ week: `Wk ${shortDay(d.day)}`, study: r1(d.study), revision: r1(d.revision), academic: r1(d.academic) }))
  return (
    <ChartFrame id={id} title={`${title} (minutes per week)`} empty={data.length === 0 || total === 0} summary={`${title}: ${data.length} weeks, ${r1(total)} minutes in total, split into self-study, revision and academic work. Simulated.`}
      table={{ columns: ['Week starting', 'Self-study', 'Revision', 'Academic'], rows: rows.map((r) => [r.week, r.study, r.revision, r.academic]) }}>
      <div style={{ height: H }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height: H }}>
        <BarChart data={rows} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="week" tick={tick} interval="preserveStartEnd" minTickGap={24} stroke={GRID} /><YAxis tick={tick} stroke={GRID} />
          <Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="study" name={ACT_LABEL.study} stackId="a" fill={ACT.study} isAnimationActive={anim} animationDuration={500} />
          <Bar dataKey="revision" name={ACT_LABEL.revision} stackId="a" fill={ACT.revision} isAnimationActive={anim} animationDuration={500} />
          <Bar dataKey="academic" name={ACT_LABEL.academic} stackId="a" fill={ACT.academic} isAnimationActive={anim} animationDuration={500} />
        </BarChart></ResponsiveContainer></div>
    </ChartFrame>
  )
}

export function StudyBreakStack({ id, data }: { id: string; data: DayTotals[] }) {
  const anim = useAnim(), total = data.reduce((s, d) => s + d.total + d.rest, 0)
  const rows = data.map((d) => ({ day: shortDay(d.day), study: r1(d.total), rest: r1(d.rest) }))
  return (
    <ChartFrame id={id} title="Study and break history (minutes per day)" empty={data.length === 0 || total === 0} summary={`Study versus rest per day for ${data.length} days. Simulated.`}
      table={{ columns: ['Day', 'Study (min)', 'Rest (min)'], rows: rows.map((r) => [r.day, r.study, r.rest]) }}>
      <div style={{ height: H }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height: H }}>
        <BarChart data={rows} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="day" tick={tick} interval="preserveStartEnd" minTickGap={20} stroke={GRID} /><YAxis tick={tick} stroke={GRID} />
          <Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="study" name="Study" stackId="a" fill={ACT.study} isAnimationActive={anim} animationDuration={500} /><Bar dataKey="rest" name="Rest" stackId="a" fill={ACT.rest} isAnimationActive={anim} animationDuration={500} />
        </BarChart></ResponsiveContainer></div>
    </ChartFrame>
  )
}

export function WeekdayBars({ id, data }: { id: string; data: { idx: number; avg: number }[] }) {
  const anim = useAnim(), names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const rows = data.map((d) => ({ day: names[d.idx], avg: d.avg }))
  return (
    <ChartFrame id={id} title="Weekly pattern (average minutes per weekday)" empty={data.every((d) => d.avg === 0)} summary={`Average minutes per weekday: ${rows.map((r) => `${r.day} ${r.avg}`).join(', ')}. Simulated.`}
      table={{ columns: ['Weekday', 'Average minutes'], rows: rows.map((r) => [r.day, r.avg]) }}>
      <div style={{ height: 160 }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 360, height: 160 }}>
        <BarChart data={rows} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="day" tick={tick} stroke={GRID} /><YAxis tick={tick} stroke={GRID} />
          <Tooltip {...tip} /><Bar dataKey="avg" name="Average minutes" fill={ACT.study} isAnimationActive={anim} animationDuration={500} /></BarChart></ResponsiveContainer></div>
    </ChartFrame>
  )
}

export function EstActual({ id, data }: { id: string; data: { name: string; estimated: number; actual: number }[] }) {
  const anim = useAnim()
  return (
    <ChartFrame id={id} title="Estimated versus actual effort (minutes per topic)" empty={data.length === 0 || data.every((d) => d.actual === 0)} emptyText="No sessions linked to a topic in this range."
      summary={`Estimated versus actual minutes for ${data.length} topics. ${data.map((d) => `${d.name}: estimated ${d.estimated}, actual ${d.actual}`).join('; ')}. Simulated.`}
      table={{ columns: ['Topic', 'Estimated', 'Actual'], rows: data.map((d) => [d.name, d.estimated, d.actual]) }}>
      <div style={{ height: H }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height: H }}>
        <BarChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="name" tick={tick} interval={0} stroke={GRID} tickFormatter={(v: string) => (v.length > 9 ? `${v.slice(0, 8)}.` : v)} /><YAxis tick={tick} stroke={GRID} />
          <Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="estimated" name="Estimated" fill="#a9a093" isAnimationActive={anim} animationDuration={500} /><Bar dataKey="actual" name="Actual" fill={ACT.study} isAnimationActive={anim} animationDuration={500} /></BarChart></ResponsiveContainer></div>
    </ChartFrame>
  )
}

export function RevisionLine({ id, data }: { id: string; data: DayTotals[] }) {
  const anim = useAnim(), total = data.reduce((s, d) => s + d.revision, 0)
  const rows = data.map((d) => ({ week: shortDay(d.day), revision: r1(d.revision) }))
  return (
    <ChartFrame id={id} title="Revision activity (minutes per week)" empty={data.length === 0 || total === 0} summary={`Revision minutes per week over ${data.length} weeks, ${r1(total)} in total. Simulated.`}
      table={{ columns: ['Week starting', 'Revision (min)'], rows: rows.map((r) => [r.week, r.revision]) }}>
      <div style={{ height: 160 }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 360, height: 160 }}>
        <LineChart data={rows} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke={GRID} vertical={false} /><XAxis dataKey="week" tick={tick} interval="preserveStartEnd" minTickGap={24} stroke={GRID} /><YAxis tick={tick} stroke={GRID} />
          <Tooltip {...tip} /><Line type="monotone" dataKey="revision" name="Revision (min)" stroke={ACT.revision} strokeWidth={2} dot={false} isAnimationActive={anim} animationDuration={500} /></LineChart></ResponsiveContainer></div>
    </ChartFrame>
  )
}

export function DonutChart({ id, title, parts, unit = 'min' }: { id: string; title: string; parts: { name: string; value: number; color: string }[]; unit?: string }) {
  const anim = useAnim(), total = parts.reduce((s, p) => s + p.value, 0)
  return (
    <ChartFrame id={id} title={title} empty={total === 0} summary={`${title}: ${parts.map((p) => `${p.name} ${total ? Math.round((p.value / total) * 100) : 0} percent`).join(', ')}. Simulated.`}
      table={{ columns: ['Category', unit, 'Share'], rows: parts.map((p) => [p.name, Math.round(p.value), `${total ? Math.round((p.value / total) * 100) : 0}%`]) }}>
      <div className="flex flex-wrap items-center gap-3">
        <div style={{ width: 130, height: 130 }}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 130, height: 130 }}>
          <PieChart><Pie data={parts} dataKey="value" nameKey="name" innerRadius={38} outerRadius={60} stroke="#141310" isAnimationActive={anim} animationDuration={500}>{parts.map((p) => <Cell key={p.name} fill={p.color} />)}</Pie><Tooltip {...tip} /></PieChart></ResponsiveContainer></div>
        <ul className="space-y-1">{parts.map((p) => <li key={p.name} className="flex items-center gap-2"><span aria-hidden className="h-2.5 w-2.5" style={{ background: p.color }} />{p.name}<span className="font-mono text-muted">{Math.round(p.value)} {unit}</span></li>)}</ul>
      </div>
    </ChartFrame>
  )
}
