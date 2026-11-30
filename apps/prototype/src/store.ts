import { reactive, watch } from 'vue'
import { apply, back, jumpTo, skipTime, startCase, type Case, type Input, type L, type Lang } from '@huquqim/engine'
import { routes } from './routes'
import type { Analysis } from './analyze'

type View = 'landing' | 'case'

export const state = reactive({
  lang: 'uz' as Lang,
  view: 'landing' as View,
  routeId: 'alimony',
  channel: 'web' as 'web' | 'tg',
  case: null as Case | null,
  // facts found by the situation analysis, shown in the case card
  ai: null as Analysis | null,
  // filled once, reused by every document template; kept in memory only
  profile: {} as Record<string, L>,
  // submissions sent through the (simulated) integration with state bodies
  sent: [] as { nodeId: string; authority: string; at: string; ref: string }[],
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

export function open(routeId: string, entryId: string) {
  state.routeId = routeId
  state.case = startCase(routes[routeId], entryId)
  state.ai = null
  state.sent = []
  state.view = 'case'
  location.hash = `#/${routeId}/${entryId}`
  window.scrollTo({ top: 0 })
}

export function goHome() {
  state.view = 'landing'
  state.case = null
  state.ai = null
  state.sent = []
  location.hash = '#/'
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

function fromHash() {
  const [, r, e] = location.hash.replace(/^#\/?/, '#/').split('/')
  if (r && e && routes[r]?.entries.some((x) => x.id === e)) {
    if (!state.case || state.routeId !== r) {
      state.routeId = r
      state.case = startCase(routes[r], e)
    }
    state.view = 'case'
  } else {
    state.view = 'landing'
    state.case = null
  }
}
window.addEventListener('hashchange', fromHash)
fromHash()
