// Local-date helpers. Day keys are YYYY-MM-DD in the viewer's local time zone.
export const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
export const parseDay = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (k: string, n: number) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d.getTime()) }
export const daysBetween = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86400000)
export const rangeDays = (from: string, to: string) => Array.from({ length: Math.max(0, daysBetween(from, to) + 1) }, (_, i) => addDays(from, i))
/** 0 = Monday ... 6 = Sunday */
export const weekdayIdx = (k: string) => (parseDay(k).getDay() + 6) % 7
export const weekStart = (k: string) => addDays(k, -weekdayIdx(k))
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const shortDay = (k: string) => { const d = parseDay(k); return `${d.getDate()} ${MONTHS[d.getMonth()]}` }
export const longDay = (k: string) => { const d = parseDay(k); return `${WEEKDAYS[weekdayIdx(k)]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` }
export const hhmm = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }
export const at = (k: string, h: number, m = 0) => { const d = parseDay(k); d.setHours(h, m, 0, 0); return d.getTime() }
