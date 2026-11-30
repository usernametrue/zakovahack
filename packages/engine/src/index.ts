import { calculators } from './calc'
import type { Case, CaseEventType, L, Lang, Route, RouteNode } from './types'

export * from './types'
export * from './calc'

const DAY = 24 * 60 * 60 * 1000

// JSON copy instead of structuredClone: works on reactive proxies from UI frameworks
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x))

export function getNode(route: Route, id: string): RouteNode {
  const node = route.nodes.find((n) => n.id === id)
  if (!node) throw new Error(`Node "${id}" not found in route "${route.id}"`)
  return node
}

export function startCase(route: Route, entryId: string, now = new Date()): Case {
  const entry = route.entries.find((e) => e.id === entryId)
  if (!entry) throw new Error(`Entry "${entryId}" not found`)
  const c: Case = {
    id: `${route.id}-${now.getTime()}`,
    routeId: route.id,
    routeVersion: route.version,
    answers: { entry: entryId },
    currentNodeId: entry.start,
    trail: [entry.start],
    events: [],
    clock: now.toISOString(),
  }
  log(c, 'started', entry.start, entry.title)
  return settle(route, c)
}

function log(c: Case, type: CaseEventType, nodeId: string, label: L) {
  c.events.push({ at: c.clock, type, nodeId, label })
}

function matches(when: Record<string, unknown>, answers: Case['answers']) {
  return Object.entries(when).every(([k, v]) => answers[k] === v)
}

/** Follows automatic transitions until a node needs the person */
function settle(route: Route, c: Case): Case {
  for (let guard = 0; guard < 20; guard++) {
    const node = getNode(route, c.currentNodeId)
    if (!node.auto?.length) return c
    const hit = node.auto.find((t) => matches(t.when, c.answers)) ?? node.auto.find((t) => Object.keys(t.when).length === 0)
    if (!hit) return c
    c.currentNodeId = hit.to
    c.trail.push(hit.to)
  }
  throw new Error('Too many automatic transitions')
}

const eventForKind: Partial<Record<RouteNode['kind'], CaseEventType>> = {
  action: 'submitted',
  response: 'responseReceived',
  escalation: 'escalated',
  specialist: 'handedOff',
}

export type Input = { optionId: string } | { value: number }

export function apply(route: Route, prev: Case, input: Input): Case {
  const c: Case = clone(prev)
  const node = getNode(route, c.currentNodeId)
  let to: string | undefined

  if ('value' in input) {
    if (!node.field) throw new Error(`Node "${node.id}" has no field`)
    c.answers[node.field] = input.value
    to = node.next
    log(c, 'answered', node.id, node.title)
  } else {
    const opt = node.options?.find((o) => o.id === input.optionId)
    if (!opt) throw new Error(`Option "${input.optionId}" not found on "${node.id}"`)
    Object.assign(c.answers, opt.set ?? {})
    to = opt.to
    const type = eventForKind[node.kind] ?? 'answered'
    log(c, type, node.id, opt.label)
    if (node.kind === 'action' && node.documentId) c.submittedAt = c.clock
  }

  if (!to) throw new Error(`No transition from "${node.id}"`)
  c.currentNodeId = to
  c.trail.push(to)
  return settle(route, c)
}

export function back(route: Route, prev: Case): Case {
  if (prev.trail.length < 2) return prev
  const c: Case = clone(prev)
  c.trail.pop()
  while (c.trail.length > 1 && getNode(route, c.trail[c.trail.length - 1]).auto?.length) c.trail.pop()
  c.currentNodeId = c.trail[c.trail.length - 1]
  c.events.pop()
  return c
}

/** Prototype only: moves the case clock forward to show what happens after a deadline */
export function skipTime(c0: Case, days: number): Case {
  const c: Case = clone(c0)
  c.clock = new Date(new Date(c.clock).getTime() + days * DAY).toISOString()
  log(c, 'timeSkipped', c.currentNodeId, { uz: `${days} kun oʻtdi`, ru: `Прошло ${days} дн.` })
  return c
}

export function addDays(iso: string, days: number, unit: 'calendar' | 'working' = 'calendar'): Date {
  const d = new Date(iso)
  if (unit === 'calendar') return new Date(d.getTime() + days * DAY)
  let left = days
  while (left > 0) {
    d.setTime(d.getTime() + DAY)
    const wd = d.getDay()
    if (wd !== 0 && wd !== 6) left--
  }
  return d
}

export function computeVars(route: Route, c: Case): Record<string, number> {
  const out: Record<string, number> = {}
  for (const id of new Set(c.trail)) {
    const calc = getNode(route, id).calc
    if (calc && calculators[calc]) Object.assign(out, calculators[calc](c.answers, route.params))
  }
  return out
}

export function formatSum(n: number, lang: Lang): string {
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return lang === 'uz' ? `${s} soʻm` : `${s} сум`
}

export function t(text: L | undefined, lang: Lang, vars: Record<string, string | number> = {}): string {
  if (!text) return ''
  return text[lang].replace(/\{\{(\w+)\}\}/g, (_, k) => {
    const v = vars[k]
    if (v === undefined) return `[${k}]`
    return typeof v === 'number' ? formatSum(v, lang) : v
  })
}

export function textVars(route: Route, c: Case): Record<string, string | number> {
  const vars: Record<string, string | number> = { ...computeVars(route, c) }
  const isMoney = (k: string) => k === 'income' || k.endsWith('Amount')
  for (const [k, v] of Object.entries(c.answers)) {
    if (typeof v === 'boolean' || k in vars) continue
    vars[k] = typeof v === 'number' && !isMoney(k) ? String(v) : v
  }
  for (const [k, prm] of Object.entries(route.params)) if (!(k in vars)) vars[`param_${k}`] = prm.value
  return vars
}

export function stationIndex(route: Route, c: Case): number {
  return route.stations.findIndex((s) => s.id === getNode(route, c.currentNodeId).station)
}

/** Direct move to a node, used for "connect a lawyer" shortcuts available on any step */
export function jumpTo(route: Route, prev: Case, nodeId: string): Case {
  const c: Case = clone(prev)
  const node = getNode(route, nodeId)
  log(c, 'handedOff', prev.currentNodeId, node.title)
  c.currentNodeId = nodeId
  c.trail.push(nodeId)
  return settle(route, c)
}
