<script setup lang="ts">
import { computed, ref } from 'vue'
import { getNode, t, textVars, type Lang } from '@huquqim/engine'
import { state, goCabinet, openRecord, open, signOut, goHome, type CabTab, type CaseRecord } from '../store'
import { routes } from '../routes'
import { ui } from '../i18n'
import { milestones, daysLeft, sameDay, toIcs, type Milestone } from '../deadlines'
import { longDate, shortDate } from '../format'
import { fillValues } from '../profile'
import Logo from '../components/Logo.vue'
import LangSwitch from '../components/LangSwitch.vue'
import StationBar from '../components/StationBar.vue'
import AiBox from '../components/AiBox.vue'
import DocSheet from '../components/DocSheet.vue'
import Girih from '../components/Girih.vue'
import CountdownRing from '../components/cabinet/CountdownRing.vue'
import CalendarMonth from '../components/cabinet/CalendarMonth.vue'
import MilestoneTimeline from '../components/cabinet/MilestoneTimeline.vue'
import CaseView from '../components/cabinet/CaseView.vue'

const lang = computed<Lang>(() => state.lang)

const summaries = computed(() =>
  state.cases.map((rec) => {
    const route = routes[rec.routeId]
    const node = getNode(route, rec.case.currentNodeId)
    const ms = milestones(route, rec.case)
    // the legal deadline of the current step, or the nearest court term when the case waits for the court
    const due = ms.find((m) => m.kind === 'due') ?? ms.find((m) => m.kind === 'court' && !m.conditional && daysLeft(m.date, m.clock) >= 0)
    const entry = route.entries.find((e) => e.id === rec.case.answers.entry)
    const station = route.stations.findIndex((s) => s.id === node.station)
    const started = rec.case.events[0]?.at
    return { rec, route, node, ms, due, entry, station, started, active: node.kind !== 'done' }
  }),
)
const active = computed(() => summaries.value.filter((s) => s.active))
const current = computed(() => [...active.value].sort((a, b) => (a.due?.date.getTime() ?? Infinity) - (b.due?.date.getTime() ?? Infinity))[0])
const allMs = computed(() => summaries.value.flatMap((s) => s.ms))
const upcoming = computed(() => allMs.value.filter((m) => m.kind !== 'done' && daysLeft(m.date, m.clock) >= 0).sort((a, b) => a.date.getTime() - b.date.getTime()))

const notifications = computed(() => {
  const out: { text: string; when: Date; tone: 'warn' | 'ok' }[] = []
  for (const s of active.value) {
    if (s.due) {
      const d = daysLeft(s.due.date, s.due.clock)
      out.push({
        text: lang.value === 'uz' ? `${t(s.route.title, 'uz')} - ${s.due.title.uz}, ${d} kun qoldi` : `${t(s.route.title, 'ru')} - ${s.due.title.ru}, осталось ${d} дн.`,
        when: s.due.date,
        tone: 'warn',
      })
    }
    for (const x of s.rec.sent) out.push({ text: `${x.authority} - ${ui('sendStepOk', lang.value)} ${x.ref}`, when: new Date(x.at), tone: 'ok' })
  }
  return out
})
const bellOpen = ref(false)

const tabs: { id: CabTab; icon: string }[] = [
  { id: 'home', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  { id: 'cases', icon: 'M4 7h16v12H4zM9 7V5h6v2' },
  { id: 'calendar', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5' },
  { id: 'docs', icon: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7' },
]

// calendar tab
const pickedDay = ref<Date>(upcoming.value.find((m) => m.kind === 'due')?.date ?? new Date())
const dayItems = computed(() => allMs.value.filter((m) => sameDay(m.date, pickedDay.value)))
const summaryOf = (caseId: string) => summaries.value.find((s) => s.rec.case.id === caseId)
// what the picked date means: which case, which step, on what legal basis
const explain = (m: Milestone) => {
  const s = summaryOf(m.caseId)
  const route = routes[m.routeId]
  const node = route.nodes.find((n) => n.id === m.nodeId)
  const basis = m.basisId ? route.legalBasis[m.basisId] : undefined
  const d = daysLeft(m.date, m.clock)
  return {
    s,
    step: node && s ? t(node.title, lang.value, docVars(s.rec)) : '',
    basis: basis ? { text: `${t(basis.act, lang.value)}, ${basis.article}`, url: basis.lexUrl } : null,
    why: m.explain ? m.explain[lang.value] : ui(('calWhy_' + m.kind) as 'calWhy_due', lang.value),
    rel: d === 0 ? ui('calToday', lang.value) : d > 0 ? `${d} ${ui('calLeft', lang.value)}` : `${-d} ${ui('calPast', lang.value)}`,
  }
}
function showDay(d: Date) {
  pickedDay.value = d
  goCabinet('calendar')
}

// new case from the cabinet: pick a situation, the case opens right here and joins the list
const situations = computed(() => Object.values(routes).flatMap((r) => r.entries.map((e) => ({ route: r, entry: e }))))
const pickerOpen = ref(false)
function downloadIcs() {
  const ics = toIcs(upcoming.value, routes, lang.value)
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'huquqim-muddatlar.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// docs tab
const docs = computed(() =>
  summaries.value.flatMap((s) =>
    [...new Set(s.rec.case.trail)]
      .map((id) => getNode(s.route, id))
      .filter((n) => n.documentId && (n.kind === 'action' || n.kind === 'escalation'))
      .map((n) => {
        const sent = s.rec.sent.find((x) => x.nodeId === n.id)
        const submitted = s.rec.case.events.find((e) => e.nodeId === n.id && e.type === 'submitted')
        return { key: `${s.rec.id}-${n.id}`, s, node: n, sent, submitted }
      }),
  ),
)
const openDoc = ref<string | null>(null)
const docVars = (rec: CaseRecord) => textVars(routes[rec.routeId], rec.case)
const docFills = (rec: CaseRecord) => fillValues(state.profile, routes[rec.routeId], rec.case, lang.value)
const debtor = computed(() => state.profile.debtor?.[lang.value])
const caseTitle = (s: { route: (typeof summaries.value)[number]['route']; entry?: { title: { uz: string; ru: string } } }) => (s.entry ? t(s.entry.title, lang.value) : t(s.route.title, lang.value))
const statusOf = (s: (typeof summaries.value)[number]) => (s.active ? t(s.node.title, lang.value, docVars(s.rec)) : ui('cabClosed', lang.value))
</script>

<template>
  <div class="cab">
    <aside class="side">
      <a href="#/" class="brand" @click.prevent="goHome()"><Logo /></a>
      <nav>
        <button v-for="tb in tabs" :key="tb.id" :aria-current="state.tab === tb.id || (tb.id === 'cases' && state.tab === 'case') ? 'page' : undefined" @click="goCabinet(tb.id)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="tb.icon" /></svg>
          {{ ui(('tab_' + tb.id) as 'tab_home', lang) }}
          <span v-if="tb.id === 'cases'" class="count">{{ active.length }}</span>
        </button>
      </nav>
      <div class="side-girih" aria-hidden="true"><Girih :cols="3" :rows="3" :cell="70" /></div>
      <div class="me">
        <span class="ava">{{ state.user?.name[lang].slice(0, 1) }}</span>
        <span class="me-name">{{ state.user?.name[lang] }}<small>OneID</small></span>
        <button class="out" @click="signOut()">{{ ui('signOut', lang) }}</button>
      </div>
    </aside>

    <main class="main">
      <header class="top">
        <div>
          <p class="hello">{{ ui('cabHello', lang) }}, {{ state.user?.name[lang] }}</p>
          <p class="today">{{ longDate(new Date(), lang) }}</p>
        </div>
        <div class="tools">
          <div class="bell-wrap">
            <button class="bell" :aria-expanded="bellOpen" :aria-label="ui('cabNotifications', lang)" @click="bellOpen = !bellOpen">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" /></svg>
              <span v-if="notifications.length" class="badge">{{ notifications.length }}</span>
            </button>
            <div v-if="bellOpen" class="bell-pop">
              <p v-for="(n, i) in notifications" :key="i" :class="n.tone">
                <span class="when">{{ shortDate(n.when) }}</span>{{ n.text }}
              </p>
            </div>
          </div>
          <LangSwitch />
          <button class="out-m" @click="signOut()">{{ ui('signOut', lang) }}</button>
        </div>
      </header>

      <span class="sample-note">{{ ui('cabSample', lang) }}</span>

      <!-- HOME -->
      <section v-if="state.tab === 'home'" class="home">
        <article class="newcase">
          <div>
            <h3>{{ ui('cabNew', lang) }}</h3>
            <p class="nc-sub">{{ ui('cabNewSub', lang) }}</p>
          </div>
          <AiBox :lang="lang" class="ai-in" />
          <div class="pick-wrap">
            <p class="pick-h">{{ ui('cabPick', lang) }}</p>
            <div class="sits">
              <button v-for="x in situations" :key="x.route.id + x.entry.id" class="sit" :style="{ '--c': x.route.color }" @click="open(x.route.id, x.entry.id)">
                <span class="sw"></span>
                <span><b>{{ t(x.entry.title, lang) }}</b><small>{{ t(x.route.title, lang) }}</small></span>
              </button>
            </div>
          </div>
        </article>
        <article v-if="current" class="current" :style="{ '--c': current.route.color }">
          <div class="cur-head">
            <span class="chip"><span class="sw"></span>{{ t(current.route.title, lang) }}</span>
            <span class="muted small">{{ ui('cabCurrent', lang) }}</span>
          </div>
          <div class="cur-body">
            <div class="cur-text">
              <h2>{{ caseTitle(current) }}</h2>
              <p v-if="debtor && current.route.id === 'alimony'" class="muted">{{ ui('cabDebtor', lang) }} {{ debtor }}</p>
              <p class="now"><span class="pulse"></span>{{ t(current.node.title, lang, docVars(current.rec)) }}</p>
              <p v-if="current.due" class="due-line">{{ current.due.title[lang] }} - <b>{{ longDate(current.due.date, lang) }}</b></p>
              <div class="cur-actions">
                <button class="btn" @click="openRecord(current.rec.id)">{{ ui('cabOpenCase', lang) }}</button>
                <button class="btn ghost" @click="goCabinet('calendar')">{{ ui('tab_calendar', lang) }}</button>
              </div>
            </div>
            <CountdownRing v-if="current.due && current.node.deadline" :left="daysLeft(current.due.date, current.due.clock)" :total="current.node.deadline.days" :color="current.route.color" :label="ui('daysLeft', lang)" />
          </div>
          <StationBar :route="current.route" :current="current.station" :lang="lang" />
        </article>

        <aside class="soon">
          <h3>{{ ui('cabSoon', lang) }}</h3>
          <ul>
            <li v-for="(m, i) in upcoming.slice(0, 5)" :key="i" :class="[m.kind, { cond: m.conditional }]" :style="{ '--c': m.color }">
              <button class="soon-btn" @click="showDay(m.date)">
                <span class="d"><b>{{ m.date.getDate() }}</b>{{ shortDate(m.date).slice(3) }}</span>
                <span>{{ m.title[lang] }}<small>{{ daysLeft(m.date, m.clock) }} {{ ui('daysLeft', lang) }}</small></span>
              </button>
            </li>
          </ul>
          <button class="link" @click="goCabinet('calendar')">{{ ui('cabAllDates', lang) }}</button>
        </aside>

        <article v-if="current" class="stages">
          <h3>{{ ui('cabStages', lang) }}</h3>
          <MilestoneTimeline :items="current.ms" :lang="lang" />
        </article>

      </section>

      <!-- CASES -->
      <section v-else-if="state.tab === 'cases'" class="cases">
        <div class="cases-head">
          <h2>{{ ui('tab_cases', lang) }}</h2>
          <button class="btn small" :aria-expanded="pickerOpen" @click="pickerOpen = !pickerOpen">{{ ui('cabNewCase', lang) }}</button>
        </div>
        <div v-if="pickerOpen" class="sits in-cases">
          <button v-for="x in situations" :key="x.route.id + x.entry.id" class="sit" :style="{ '--c': x.route.color }" @click="open(x.route.id, x.entry.id)">
            <span class="sw"></span>
            <span><b>{{ t(x.entry.title, lang) }}</b><small>{{ t(x.route.title, lang) }}</small></span>
          </button>
        </div>
        <button v-for="s in summaries" :key="s.rec.id" class="case-row" :class="{ closed: !s.active }" :style="{ '--c': s.route.color }" @click="openRecord(s.rec.id)">
          <span class="bar"></span>
          <span class="cr-main">
            <span class="cr-route">{{ t(s.route.title, lang) }}<small v-if="s.started">{{ ui('cabOpened', lang) }} {{ shortDate(new Date(s.started)) }}</small></span>
            <b>{{ caseTitle(s) }}</b>
            <span class="muted">{{ statusOf(s) }}</span>
          </span>
          <span class="cr-mini">
            <span v-for="(st, i) in s.route.stations" :key="st.id" class="pip" :class="{ on: i <= s.station }"></span>
          </span>
          <span class="cr-due">
            <template v-if="s.due"><b>{{ daysLeft(s.due.date, s.due.clock) }}</b> {{ ui('daysLeft', lang) }}</template>
            <span v-else-if="!s.active" class="pill">{{ ui('cabClosed', lang) }}</span>
            <span v-else class="pill go-on">{{ ui('next', lang) }}</span>
          </span>
        </button>
      </section>

      <!-- CALENDAR -->
      <section v-else-if="state.tab === 'calendar'" class="calendar">
        <div class="cal-head">
          <h2>{{ ui('tab_calendar', lang) }}</h2>
          <button class="btn ghost small" @click="downloadIcs">{{ ui('cabIcs', lang) }}</button>
        </div>
        <div class="legend">
          <span><i class="lg done"></i>{{ lang === 'uz' ? 'Bajarildi' : 'Сделано' }}</span>
          <span><i class="lg due"></i>{{ lang === 'uz' ? 'Qonuniy muddat' : 'Срок по закону' }}</span>
          <span><i class="lg reminder"></i>{{ lang === 'uz' ? 'Eslatma' : 'Напоминание' }}</span>
          <span><i class="lg next"></i>{{ lang === 'uz' ? 'Javob kelmasa' : 'Если не ответят' }}</span>
          <span><i class="lg court"></i>{{ ui('calKind_court', lang) }}</span>
          <span><i class="lg court cond"></i>{{ lang === 'uz' ? 'Sud, agar eʼtiroz boʻlsa' : 'Суд, если будет возражение' }}</span>
        </div>
        <div class="cal-grid">
          <CalendarMonth :items="allMs" :lang="lang" :start="pickedDay" :initial="pickedDay" @pick="pickedDay = $event" />
          <aside class="day-panel">
            <h3>{{ longDate(pickedDay, lang) }}</h3>
            <template v-if="!dayItems.length">
              <p class="muted">{{ ui('cabNoEvents', lang) }}</p>
              <p class="hint">{{ ui('calHint', lang) }}</p>
            </template>
            <ul v-else class="evs">
              <li v-for="(m, i) in dayItems" :key="i" class="ev" :class="[m.kind, { cond: m.conditional }]" :style="{ '--c': m.color }">
                <template v-for="x in [explain(m)]" :key="'x'">
                  <div class="ev-head">
                    <span class="kind"><i class="lg" :class="[m.kind, { cond: m.conditional }]"></i>{{ ui(('calKind_' + m.kind) as 'calKind_due', lang) }}<em v-if="m.conditional" class="cond-tag">{{ ui('calCond', lang) }}</em></span>
                    <span class="rel">{{ x.rel }}</span>
                  </div>
                  <b class="ev-title">{{ m.title[lang] }}</b>
                  <p class="why">{{ x.why }}</p>
                  <dl class="ev-meta">
                    <div v-if="x.s"><dt>{{ ui('tab_case', lang) }}</dt><dd>{{ caseTitle(x.s) }}<small>{{ t(x.s.route.title, lang) }}</small></dd></div>
                    <div v-if="x.step"><dt>{{ ui('calStep', lang) }}</dt><dd>{{ x.step }}</dd></div>
                    <div v-if="x.basis"><dt>{{ ui('calBasis', lang) }}</dt><dd><a :href="x.basis.url" target="_blank" rel="noopener">{{ x.basis.text }}</a></dd></div>
                  </dl>
                  <button v-if="x.s" class="btn small" @click="openRecord(x.s.rec.id)">{{ ui('cabOpenCase', lang) }}</button>
                </template>
              </li>
            </ul>
            <template v-for="s in active" :key="s.rec.id">
              <h3 class="tl-h">{{ caseTitle(s) }}</h3>
              <MilestoneTimeline :items="s.ms" :lang="lang" />
            </template>
          </aside>
        </div>
      </section>

      <!-- OPEN CASE, inside the cabinet -->
      <CaseView v-else-if="state.tab === 'case' && state.case" />

      <!-- DOCS -->
      <section v-else class="docs">
        <h2>{{ ui('tab_docs', lang) }}</h2>
        <div v-for="d in docs" :key="d.key" class="doc-row" :style="{ '--c': d.s.route.color }">
          <button class="dr-head" :aria-expanded="openDoc === d.key" @click="openDoc = openDoc === d.key ? null : d.key">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM15 3v4h4" /></svg>
            <span class="dr-main">
              <b>{{ t(d.s.route.documents[d.node.documentId!].title, lang) }}</b>
              <small>{{ t(d.s.route.title, lang) }}</small>
            </span>
            <span v-if="d.sent" class="st sent">{{ d.sent.authority }}, {{ d.sent.ref }}</span>
            <span v-else-if="d.submitted" class="st sub">{{ ui('cabSubmitted', lang) }}</span>
            <span v-else class="st draft">{{ ui('cabDraft', lang) }}</span>
          </button>
          <div v-if="openDoc === d.key" class="dr-body">
            <DocSheet :route="d.s.route" :doc-id="d.node.documentId!" :lang="lang" :vars="docVars(d.s.rec)" :fills="docFills(d.s.rec)" compact />
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.cab {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
}
.side {
  position: sticky;
  top: 0;
  height: 100vh;
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  gap: 1.4rem;
  padding: 1.2rem 1rem;
  background: var(--ink);
  color: var(--paper);
  overflow: hidden;
}
.brand {
  text-decoration: none;
  color: var(--paper);
}
.brand :deep(.tld) {
  color: #8f97aa;
}
.brand :deep(rect) {
  fill: var(--paper);
}
.brand :deep(circle) {
  fill: var(--ink);
}
nav {
  display: grid;
  gap: 0.2rem;
}
nav button {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem 0.8rem;
  border: 0;
  border-radius: 10px;
  background: none;
  color: #c6ccd8;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}
nav button svg {
  width: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  stroke-linecap: round;
}
nav button:hover {
  background: #222c48;
}
nav button[aria-current='page'] {
  background: var(--paper);
  color: var(--ink);
}
.count {
  margin-left: auto;
  font-size: 0.75rem;
  background: var(--alimony);
  color: #fff;
  border-radius: 999px;
  padding: 0 0.45rem;
}
.side-girih {
  align-self: end;
  height: 210px;
  margin: 0 -1rem;
  opacity: 0.8;
  mask-image: linear-gradient(transparent, #000 40%);
}
.me {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.3rem 0.6rem;
  align-items: center;
}
.ava {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--alimony);
  font-weight: 700;
}
.me-name {
  display: grid;
  font-weight: 650;
  line-height: 1.2;
}
.me-name small {
  font-weight: 400;
  color: #8f97aa;
  font-size: 0.75rem;
}
.out {
  grid-column: 1 / -1;
  justify-self: start;
  border: 0;
  background: none;
  color: #8f97aa;
  font-size: 0.82rem;
  text-decoration: underline;
  cursor: pointer;
  padding: 0;
}
.out-m {
  display: none;
  border: 0;
  background: none;
  color: var(--ink-soft);
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.82rem;
}
.main {
  padding: 1.4rem clamp(1rem, 3vw, 2.4rem) 3rem;
  min-width: 0;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.hello {
  font-size: var(--step-2);
  font-weight: 700;
  letter-spacing: -0.03em;
}
.today {
  color: var(--ink-soft);
  font-size: 0.9rem;
}
.tools {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}
.bell-wrap {
  position: relative;
}
.bell {
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid var(--rule);
  background: var(--sheet);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.bell svg {
  width: 20px;
  fill: none;
  stroke: var(--ink);
  stroke-width: 1.8;
  stroke-linejoin: round;
}
.badge {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--alimony);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  display: grid;
  place-items: center;
}
.bell-pop {
  position: absolute;
  right: 0;
  top: 50px;
  z-index: 10;
  width: min(340px, 85vw);
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-radius: 14px;
  padding: 0.5rem;
  box-shadow: 0 18px 40px -20px rgba(23, 32, 58, 0.45);
  animation: drop 0.25s var(--ease);
}
@keyframes drop {
  from {
    opacity: 0;
    translate: 0 -6px;
  }
}
.bell-pop p {
  padding: 0.6rem 0.7rem;
  border-radius: 8px;
  font-size: 0.88rem;
  display: grid;
  gap: 0.1rem;
}
.bell-pop p.warn {
  background: rgba(200, 71, 58, 0.08);
}
.bell-pop .when {
  font-size: 0.72rem;
  color: var(--ink-faint);
}
.sample-note {
  display: inline-block;
  margin: 0.8rem 0 1.2rem;
  font-size: 0.75rem;
  color: var(--seal);
  border: 1px dashed rgba(59, 61, 191, 0.5);
  border-radius: 999px;
  padding: 0.1rem 0.7rem;
}
h2 {
  font-size: var(--step-2);
}
h3 {
  font-size: 1.05rem;
  margin-bottom: 0.8rem;
}
.home {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 1.2rem;
  align-items: start;
}
.current,
.soon,
.stages,
.newcase {
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-radius: var(--r-panel);
  padding: 1.3rem 1.4rem;
}
.current {
  border-top: 6px solid var(--c);
  display: grid;
  gap: 1.2rem;
  animation: rise 0.5s var(--ease) both;
}
@keyframes rise {
  from {
    opacity: 0;
    translate: 0 12px;
  }
}
.cur-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.sw {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--c);
}
.small {
  font-size: 0.8rem;
}
.cur-body {
  display: flex;
  gap: 1.5rem;
  justify-content: space-between;
  align-items: center;
}
.cur-text {
  display: grid;
  gap: 0.4rem;
}
.cur-text h2 {
  font-size: var(--step-2);
}
.now {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 650;
  margin-top: 0.4rem;
}
.pulse {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--c);
  animation: pulse 1.6s ease-in-out infinite;
}
@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}
.due-line {
  color: var(--ink-soft);
}
.cur-actions {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-top: 0.6rem;
}
.soon ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.6rem;
}
.soon-btn {
  display: grid;
  grid-template-columns: 3.2rem 1fr;
  gap: 0.8rem;
  align-items: center;
  width: 100%;
  padding: 0.25rem;
  margin: -0.25rem;
  border: 0;
  border-radius: 12px;
  background: none;
  font: inherit;
  font-size: 0.9rem;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s;
}
.soon-btn:hover {
  background: var(--paper);
}
.soon li small {
  display: block;
  font-size: 0.75rem;
  color: var(--ink-faint);
}
.soon .d {
  display: grid;
  justify-items: center;
  line-height: 1;
  padding: 0.4rem 0;
  border-radius: 10px;
  border: 1.5px solid var(--rule);
  font-size: 0.7rem;
  color: var(--ink-soft);
}
.soon .d b {
  font-size: 1.3rem;
  color: var(--ink);
}
.soon .due .d {
  border-color: var(--c);
  background: var(--c);
  color: #fff;
}
.soon .due .d b {
  color: #fff;
}
.soon .next .d {
  border-style: dashed;
}
.soon .court .d {
  border-color: var(--ink);
  background: var(--ink);
  color: #c6ccd8;
}
.soon .court .d b {
  color: #fff;
}
.soon .court.cond .d {
  background: none;
  border-style: dashed;
  color: var(--ink-soft);
}
.soon .court.cond .d b {
  color: var(--ink);
}
.link {
  margin-top: 0.8rem;
  border: 0;
  background: none;
  padding: 0;
  color: var(--ink-soft);
  text-decoration: underline;
  cursor: pointer;
}
.newcase {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
  gap: 1.5rem;
  align-items: start;
}
.newcase h3 {
  font-size: var(--step-1);
  margin: 0.2rem 0 0.4rem;
}
.nc-sub {
  color: var(--ink-soft);
  font-size: 0.92rem;
}
.ai-in {
  margin-top: 0;
}
.ai-in :deep(.ai-label) {
  display: none;
}
@media (max-width: 900px) {
  .newcase {
    grid-template-columns: 1fr;
  }
}
.cases {
  display: grid;
  gap: 0.7rem;
}
.case-row {
  display: grid;
  grid-template-columns: 6px minmax(0, 1fr) auto 6rem;
  gap: 1.1rem;
  align-items: center;
  padding: 1rem 1.2rem 1rem 0;
  border: 1px solid var(--rule);
  border-radius: 14px;
  background: var(--sheet);
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  font: inherit;
  transition: border-color 0.2s;
}
.case-row:hover {
  border-color: var(--ink-faint);
}
.case-row .bar {
  align-self: stretch;
  background: var(--c);
}
.closed .bar {
  background: var(--rule);
}
.cr-main {
  display: grid;
  gap: 0.1rem;
}
.cr-route {
  font-size: 0.78rem;
  color: var(--c);
  font-weight: 700;
}
.cr-route small {
  color: var(--ink-faint);
  font-weight: 400;
  margin-left: 0.5rem;
}
.cr-mini {
  display: flex;
  gap: 4px;
}
.pip {
  width: 18px;
  height: 6px;
  border-radius: 3px;
  background: var(--rule);
}
.pip.on {
  background: var(--c);
}
.closed .pip.on {
  background: var(--ink-faint);
}
.cr-due {
  text-align: right;
  font-size: 0.8rem;
  color: var(--ink-soft);
}
.cr-due b {
  font-size: 1.5rem;
  color: var(--c);
  display: block;
  line-height: 1;
}
.pill.go-on {
  border-color: var(--c);
  color: var(--c);
  font-weight: 650;
}
.pill {
  border: 1px solid var(--rule);
  border-radius: 999px;
  padding: 0.1rem 0.6rem;
}
.cal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.legend {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--ink-soft);
  margin: 0.8rem 0 1rem;
}
.legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.lg {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.lg.done {
  background: var(--ink-faint);
}
.lg.due {
  background: var(--alimony);
}
.lg.reminder {
  border: 1.5px solid var(--alimony);
}
.lg.next {
  border: 1.5px dashed var(--alimony);
}
.lg.court {
  border-radius: 2px;
  background: var(--ink);
}
.lg.court.cond {
  background: none;
  border: 1.5px dashed var(--ink);
}
.cal-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 1.4rem;
  align-items: start;
}
.day-panel {
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-radius: var(--r-panel);
  padding: 1.2rem;
}
.day-panel ul {
  list-style: none;
  margin: 0 0 1rem;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}
.day-panel li {
  display: flex;
  gap: 0.6rem;
  align-items: baseline;
}
.day-panel li small {
  display: block;
  color: var(--ink-faint);
  font-size: 0.75rem;
}
.tl-h {
  margin-top: 1.2rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--rule);
}
.docs {
  display: grid;
  gap: 0.7rem;
}
.doc-row {
  border: 1px solid var(--rule);
  border-radius: 14px;
  background: var(--sheet);
  overflow: hidden;
}
.dr-head {
  width: 100%;
  display: flex;
  gap: 0.9rem;
  align-items: center;
  padding: 0.9rem 1.1rem;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
  font: inherit;
}
.dr-head svg {
  width: 22px;
  flex: none;
  fill: none;
  stroke: var(--c);
  stroke-width: 1.8;
  stroke-linejoin: round;
}
.dr-main {
  display: grid;
  flex: 1;
}
.dr-main small {
  color: var(--ink-faint);
}
.st {
  font-size: 0.75rem;
  font-weight: 650;
  border-radius: 999px;
  padding: 0.15rem 0.6rem;
  white-space: nowrap;
}
.st.sent {
  color: var(--seal);
  border: 1.5px solid var(--seal);
}
.st.sub {
  color: #145c4b;
  background: rgba(31, 138, 112, 0.12);
}
.st.draft {
  color: var(--ink-soft);
  border: 1px dashed var(--ink-faint);
}
.dr-body {
  padding: 0.5rem 1.1rem 1.4rem;
  background: var(--paper-deep);
}
.dr-body :deep(.sheet) {
  margin-inline: auto;
}
@media (max-width: 1100px) {
  .home,
  .cal-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 760px) {
  .cab {
    grid-template-columns: 1fr;
  }
  .side {
    position: sticky;
    top: 0;
    z-index: 20;
    height: auto;
    grid-template-rows: auto;
    grid-template-columns: 1fr;
    padding: 0.6rem 0.8rem;
    gap: 0.6rem;
  }
  .brand,
  .side-girih,
  .me {
    display: none;
  }
  .out-m {
    display: inline;
  }
  .top {
    align-items: flex-start;
  }
  .tools {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  nav {
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
  }
  nav button {
    flex-direction: column;
    gap: 0.2rem;
    font-size: 0.72rem;
    padding: 0.4rem;
  }
  .count {
    display: none;
  }
  .cur-body {
    flex-direction: column-reverse;
    align-items: flex-start;
  }
  .case-row {
    grid-template-columns: 6px minmax(0, 1fr) 4.5rem;
  }
  .cr-mini {
    display: none;
  }
}
.pick-wrap {
  grid-column: 1 / -1;
  border-top: 1px dashed var(--rule);
  padding-top: 1rem;
}
.pick-h {
  margin: 0 0 0.6rem;
  font-size: 0.85rem;
  color: var(--ink-soft);
}
.sits {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 0.6rem;
}
.sits.in-cases {
  padding: 1rem;
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-radius: var(--r-panel);
}
.sit {
  display: flex;
  gap: 0.6rem;
  align-items: baseline;
  padding: 0.7rem 0.9rem;
  border: 1px solid var(--rule);
  border-left: 4px solid var(--c);
  border-radius: 10px;
  background: var(--paper);
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}
.sit:hover {
  border-color: var(--c);
  background: var(--sheet);
}
.sit b {
  display: block;
  font-size: 0.92rem;
}
.sit small {
  display: block;
  font-size: 0.75rem;
  color: var(--ink-faint);
}
.sit .sw {
  flex: none;
}
.cases-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.hint {
  font-size: 0.85rem;
  color: var(--ink-soft);
}
.day-panel ul.evs {
  gap: 0.8rem;
}
.day-panel li.ev {
  display: grid;
  gap: 0.45rem;
  padding: 0.9rem 1rem;
  border: 1px solid var(--rule);
  border-left: 4px solid var(--c);
  border-radius: 12px;
  background: var(--paper);
  animation: ev-in 0.35s var(--ease) both;
}
.day-panel li.ev.next,
.day-panel li.ev.cond {
  border-left-style: dashed;
}
.day-panel li.ev.court {
  border-left-color: var(--ink);
}
.cond-tag {
  margin-left: 0.4rem;
  padding: 0.05rem 0.4rem;
  border: 1px dashed var(--rule);
  border-radius: 999px;
  font-style: normal;
  font-weight: 500;
}
@keyframes ev-in {
  from {
    opacity: 0;
    translate: 0 6px;
  }
}
.ev-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.78rem;
  color: var(--ink-soft);
}
.ev-head .kind {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 650;
}
.ev-head .rel {
  font-weight: 650;
  color: var(--ink);
}
.ev-title {
  font-size: 1rem;
}
.why {
  margin: 0;
  font-size: 0.87rem;
  color: var(--ink-soft);
  line-height: 1.45;
}
.ev-meta {
  display: grid;
  gap: 0.3rem;
  margin: 0.2rem 0;
  font-size: 0.85rem;
}
.ev-meta div {
  display: grid;
  grid-template-columns: 5.2rem 1fr;
  gap: 0.5rem;
}
.ev-meta dt {
  color: var(--ink-faint);
}
.ev-meta dd {
  margin: 0;
}
.ev-meta dd small {
  display: block;
  color: var(--ink-faint);
  font-size: 0.75rem;
}
.ev-meta a {
  color: inherit;
}
.ev .btn {
  justify-self: start;
}
</style>
