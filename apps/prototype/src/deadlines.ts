import { addDays, getNode, t, type Case, type CourtTerm, type L, type Lang, type Route } from '@huquqim/engine'

export type MilestoneKind = 'done' | 'due' | 'reminder' | 'next' | 'court'

export interface Milestone {
  date: Date
  kind: MilestoneKind
  title: L
  caseId: string
  routeId: string
  color: string
  // step of the route the date belongs to, explained when the date is picked in the calendar
  nodeId: string
  // legal basis of the deadline, if the date is a legal deadline
  basisId?: string
  // the case's own clock: moves forward when the prototype skips time
  clock: Date
}

const DAY = 86400000
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

// "Keyingi bosqich: shikoyat" -> "shikoyat"
const tail = (s: string) => (s.includes(': ') ? s.slice(s.indexOf(': ') + 2) : s)

const doneTypes = new Set(['submitted', 'responseReceived', 'escalated', 'handedOff', 'nonPerformance'])

/** When the current step started: the last real event, time skips excluded */
export function stepSince(c: Case): string {
  return [...c.events].reverse().find((e) => e.type !== 'timeSkipped')?.at ?? c.clock
}

/**
 * Milestones of one case: what already happened, the legal deadline of the current step,
 * a reminder two days before it and the projected next step if the body does not answer.
 */
export function milestones(route: Route, c: Case): Milestone[] {
  const base = { caseId: c.id, routeId: route.id, color: route.color, clock: new Date(c.clock) }
  const out: Milestone[] = []
  const started = c.events.find((e) => e.type === 'started')
  if (started) out.push({ ...base, date: new Date(started.at), kind: 'done', nodeId: started.nodeId, title: { uz: 'Ish ochildi', ru: 'Дело открыто' } })
  for (const e of c.events) if (doneTypes.has(e.type)) out.push({ ...base, date: new Date(e.at), kind: 'done', nodeId: e.nodeId, title: e.label })

  const node = getNode(route, c.currentNodeId)
  if (node.deadline) {
    const due = addDays(stepSince(c), node.deadline.days, node.deadline.unit)
    out.push({ ...base, date: due, kind: 'due', nodeId: node.id, basisId: node.deadline.legalBasisId, title: node.deadline.label })
    const remind = new Date(due.getTime() - 2 * DAY)
    if (remind.getTime() > new Date(stepSince(c)).getTime()) out.push({ ...base, date: remind, kind: 'reminder', nodeId: node.id, title: { uz: 'Eslatma - 2 kun qoldi', ru: 'Напоминание - осталось 2 дня' } })
    for (const o of node.options ?? []) {
      const next = getNode(route, o.to)
      if (next.deadline && (next.kind === 'escalation' || next.kind === 'action') && next.id !== node.id) {
        out.push({ ...base, date: addDays(due.toISOString(), next.deadline.days, next.deadline.unit), kind: 'next', nodeId: next.id, basisId: next.deadline.legalBasisId, title: { uz: `Agar javob boʻlmasa - ${tail(next.title.uz)}`, ru: `Если ответа нет - ${tail(next.title.ru)}` } })
        break
      }
    }
  }
  out.push(...courtMilestones(route, c))
  return out.sort((a, b) => a.date.getTime() - b.date.getTime())
}

function shift(d: Date, amount: number, unit: CourtTerm['offset']['unit']): Date {
  if (unit === 'workday') return addDays(d.toISOString(), amount, 'working')
  const x = new Date(d)
  if (unit === 'day') x.setDate(x.getDate() + amount)
  if (unit === 'month') x.setMonth(x.getMonth() + amount)
  if (unit === 'year') x.setFullYear(x.getFullYear() + amount)
  return x
}

/** Court and limitation terms of the route, counted from this case's own events and answers */
function courtMilestones(route: Route, c: Case): Milestone[] {
  const terms = route.courtTerms ?? []
  const base = { caseId: c.id, routeId: route.id, color: route.color, clock: new Date(c.clock) }
  const dates = new Map<string, Date>()
  const out: Milestone[] = []
  for (const term of terms) {
    let start: Date | undefined
    const a = term.anchor
    if (a.term) start = dates.get(a.term)
    else {
      const e = c.events.find((x) => x.type === a.event && (!a.nodeId || x.nodeId === a.nodeId))
      if (e) start = new Date(e.at)
    }
    if (!start) continue
    if (a.back) {
      const n = Number(c.answers[a.back.field])
      if (!Number.isFinite(n)) continue
      start = shift(start, -n, a.back.unit)
    }
    const date = shift(start, term.offset.amount, term.offset.unit)
    dates.set(term.id, date)
    if (term.hideAfter?.some((id) => c.trail.includes(id))) continue
    out.push({ ...base, date, kind: 'court', nodeId: c.currentNodeId, basisId: term.legalBasisId, title: term.label, explain: term.explain, conditional: term.conditional })
  }
  return out
}

export function daysLeft(date: Date, now = new Date()): number {
  return Math.round((dayStart(date).getTime() - dayStart(now).getTime()) / DAY)
}

export const sameDay = (a: Date, b: Date) => dayStart(a).getTime() === dayStart(b).getTime()

/** Calendar file the person can import into Google Calendar or a phone */
export function toIcs(items: Milestone[], routes: Record<string, Route>, lang: Lang): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const d8 = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
  const esc = (s: string) => s.replace(/[,;\\]/g, (m) => '\\' + m)
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Huquqim.uz//prototype//UZ', 'CALSCALE:GREGORIAN']
  items.forEach((m, i) => {
    const end = new Date(m.date.getTime() + DAY)
    lines.push(
      'BEGIN:VEVENT',
      `UID:${m.caseId}-${i}@huquqim.uz`,
      `DTSTAMP:${d8(new Date())}T000000Z`,
      `DTSTART;VALUE=DATE:${d8(m.date)}`,
      `DTEND;VALUE=DATE:${d8(end)}`,
      `SUMMARY:${esc(`${t(routes[m.routeId].title, lang)} - ${m.title[lang]}`)}`,
      'END:VEVENT',
    )
  })
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}
