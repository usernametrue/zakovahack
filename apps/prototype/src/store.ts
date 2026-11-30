import { reactive, watch } from 'vue'
import { apply, back, jumpTo, skipTime, startCase, type Case, type Input, type L, type Lang } from '@huquqim/engine'
import { routes } from './routes'
import type { Analysis } from './analyze'
import { sampleProfile } from './profile'

type View = 'landing' | 'case' | 'login' | 'cabinet'
export type CabTab = 'home' | 'cases' | 'calendar' | 'docs' | 'case'
export type Sent = { nodeId: string; authority: string; at: string; ref: string }

export interface CaseRecord {
  id: string
  routeId: string
  case: Case
  sent: Sent[]
  ai: Analysis | null
  sample?: boolean
}

export const state = reactive({
  lang: 'uz' as Lang,
  view: 'landing' as View,
  tab: 'home' as CabTab,
  routeId: 'alimony',
  channel: 'web' as 'web' | 'tg',
  case: null as Case | null,
  // facts found by the situation analysis, shown in the case card
  ai: null as Analysis | null,
  // filled once, reused by every document template; kept in memory only
  profile: {} as Record<string, L>,
  // submissions sent through the (simulated) integration with state bodies
  sent: [] as Sent[],
  // signed-in person (prototype sign-in through a simulated OneID)
  user: null as null | { name: L },
  // every case of the signed-in person; the active one is mirrored in case/routeId/sent/ai
  cases: [] as CaseRecord[],
  // case opened from the landing page: guest mode even when signed in, never saved to the account
  guest: false,
})

const readLang = (): Lang => {
  try {
    const v = localStorage.getItem('huquqim.lang')
    return v === 'ru' ? 'ru' : 'uz'
  } catch {
    return 'uz'
  }
}
state.lang = readLang()
watch(
  () => state.lang,
  (l) => {
    document.documentElement.lang = l
    try {
      localStorage.setItem('huquqim.lang', l)
    } catch {
      /* storage can be unavailable in private mode */
    }
  },
  { immediate: true },
)

export const route = () => routes[state.routeId]

/** Saves the active case into the cabinet list (only when signed in) */
function persistActive() {
  if (!state.user || !state.case || state.guest) return
  const rec: CaseRecord = { id: state.case.id, routeId: state.routeId, case: state.case, sent: state.sent, ai: state.ai }
  const i = state.cases.findIndex((c) => c.id === rec.id)
  if (i >= 0) state.cases[i] = { ...state.cases[i], ...rec }
  else state.cases.unshift(rec)
}

// Signed in: every case lives inside the cabinet, so the person never leaves their account
function showCase() {
  if (state.user && state.case && !state.guest) {
    state.view = 'cabinet'
    state.tab = 'case'
    const h = `#/cabinet/case/${state.case.id}`
    if (location.hash !== h) location.hash = h
  } else state.view = 'case'
  window.scrollTo({ top: 0 })
}

export function open(routeId: string, entryId: string, guest = false) {
  persistActive()
  state.guest = guest
  state.routeId = routeId
  state.case = startCase(routes[routeId], entryId)
  state.ai = null
  state.sent = []
  if (state.user && !guest) {
    // a new case is added to the cabinet list right away
    persistActive()
    showCase()
    return
  }
  state.view = 'case'
  location.hash = `#/${routeId}/${entryId}`
  window.scrollTo({ top: 0 })
}

export function openRecord(id: string) {
  persistActive()
  const rec = state.cases.find((c) => c.id === id)
  if (!rec) return
  state.guest = false
  state.routeId = rec.routeId
  state.case = rec.case
  state.sent = rec.sent
  state.ai = rec.ai
  if (state.user) return showCase()
  state.view = 'case'
  if (location.hash !== `#/case/${id}`) location.hash = `#/case/${id}`
  window.scrollTo({ top: 0 })
}

export function goHome() {
  persistActive()
  state.guest = false
  state.view = 'landing'
  state.case = null
  state.ai = null
  state.sent = []
  location.hash = '#/'
}

export function goCabinet(tab: CabTab = 'home') {
  persistActive()
  state.guest = false
  state.case = null
  state.ai = null
  state.sent = []
  state.tab = tab
  state.view = state.user ? 'cabinet' : 'login'
  location.hash = state.user ? `#/cabinet/${tab}` : '#/login'
  window.scrollTo({ top: 0 })
}

// Starts a case from free text: replays every answer the analysis found, stops at the first question it could not answer
export function openAnalyzed(a: Analysis) {
  open(a.routeId, a.entryId)
  for (const input of a.inputs) {
    try {
      state.case = apply(route(), state.case!, input)
    } catch {
      break
    }
  }
  state.ai = a
}

export function act(input: Input) {
  if (state.case) state.case = apply(route(), state.case, input)
}
export function stepBack() {
  if (state.case) state.case = back(route(), state.case)
}
export function goTo(nodeId: string) {
  if (state.case) state.case = jumpTo(route(), state.case, nodeId)
}
export function warp(days: number) {
  if (state.case) state.case = skipTime(state.case, days)
}

// every answer, submission and time skip goes straight into the cabinet: list, calendar and documents follow it
watch(() => [state.case, state.sent, state.ai], persistActive, { deep: true })

// ---------- sample account ----------
const DAY = 86400000
const daysAgo = (n: number) => new Date(Date.now() - n * DAY)

/** Replays answers with a date for each step, so the sample history has real spacing */
function replay(routeId: string, entryId: string, steps: [Input, number][], startDaysAgo: number): Case {
  const r = routes[routeId]
  let c = startCase(r, entryId, daysAgo(startDaysAgo))
  for (const [input, ago] of steps) {
    c.clock = daysAgo(ago).toISOString()
    c = apply(r, c, input)
  }
  c.clock = new Date().toISOString()
  return c
}

function sampleCases(): CaseRecord[] {
  const alimony = replay(
    'alimony',
    'not-paying',
    [
      [{ optionId: 'court' }, 12],
      [{ optionId: 'yes' }, 12],
      [{ value: 3 }, 12],
      [{ optionId: 'fixed' }, 12],
      [{ value: 1200000 }, 12],
      [{ optionId: 'officer' }, 12],
      [{ optionId: 'submitted' }, 9],
    ],
    12,
  )
  const sub = alimony.events[alimony.events.length - 1]
  sub.label = { uz: 'MIB.UZ orqali yuborildi, DEMO-421907', ru: 'Отправлено через MIB.UZ, DEMO-421907' }
  const salary = replay(
    'salary',
    'unpaid',
    [
      [{ optionId: 'final' }, 64],
      [{ value: 2800000 }, 64],
      [{ value: 18 }, 64],
      [{ optionId: 'demand' }, 63],
      [{ optionId: 'submitted' }, 62],
      [{ optionId: 'not' }, 55],
      [{ optionId: 'submitted' }, 54],
      [{ optionId: 'silent' }, 38],
      [{ optionId: 'court' }, 3],
      [{ optionId: 'submitted' }, 2],
    ],
    64,
  )
  const insp = salary.events.find((e) => e.nodeId === 'act-inspection' && e.type === 'submitted')!
  insp.label = { uz: 'Virtual qabulxona orqali yuborildi, DEMO-77310', ru: 'Отправлено через Виртуальную приёмную, DEMO-77310' }
  const courtSub = salary.events[salary.events.length - 1]
  courtSub.label = { uz: 'cabinet.sud.uz orqali yuborildi, DEMO-2-5521', ru: 'Отправлено через cabinet.sud.uz, DEMO-2-5521' }
  return [
    { id: alimony.id, routeId: 'alimony', case: alimony, sent: [{ nodeId: 'act-officer', authority: 'MIB.UZ', at: sub.at, ref: 'DEMO-421907' }], ai: null, sample: true },
    {
      id: salary.id + '-s',
      routeId: 'salary',
      case: { ...salary, id: salary.id + '-s' },
      sent: [
        { nodeId: 'act-inspection', authority: 'Virtual qabulxona', at: insp.at, ref: 'DEMO-77310' },
        { nodeId: 'act-salary-court', authority: 'cabinet.sud.uz', at: courtSub.at, ref: 'DEMO-2-5521' },
      ],
      ai: null,
      sample: true,
    },
  ]
}

/** Prototype sign-in: fills the profile from the sample OneID data and loads the sample cases */
export function signIn() {
  const p: Record<string, L> = {}
  for (const [k, v] of Object.entries(sampleProfile)) p[k] = v.value
  state.profile = p
  state.user = { name: { uz: 'Dilnoza', ru: 'Дилноза' } }
  state.cases = sampleCases()
  // a case started before signing in moves into the account
  state.guest = false
  persistActive()
  goCabinet('home')
}

export function signOut() {
  state.user = null
  state.cases = []
  state.profile = {}
  goHome()
}

function fromHash() {
  const parts = location.hash.replace(/^#\/?/, '').split('/')
  const [a, b] = parts
  if (a === 'login') {
    state.view = state.user ? 'cabinet' : 'login'
    return
  }
  if (a === 'cabinet') {
    if (!state.user) {
      state.view = 'login'
      return
    }
    if (b === 'case') {
      const id = parts[2]
      if (id && state.case?.id !== id) openRecord(id)
      if (state.case) {
        state.tab = 'case'
        state.view = 'cabinet'
      } else goCabinet('cases')
      return
    }
    state.tab = (['home', 'cases', 'calendar', 'docs'].includes(b) ? b : 'home') as CabTab
    state.view = 'cabinet'
    return
  }
  if (a === 'case' && b) {
    if (state.case?.id !== b) openRecord(b)
    if (state.case) state.view = 'case'
    else goCabinet()
    return
  }
  if (a && b && routes[a]?.entries.some((x) => x.id === b)) {
    if (!state.case || state.routeId !== a) {
      state.guest = true
      state.routeId = a
      state.case = startCase(routes[a], b)
    }
    state.view = 'case'
    return
  }
  state.view = 'landing'
  state.case = null
}
window.addEventListener('hashchange', fromHash)
fromHash()
