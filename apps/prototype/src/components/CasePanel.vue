<script setup lang="ts">
import { computed } from 'vue'
import { computeVars, formatSum, getNode, t, type Case, type Lang, type Route } from '@huquqim/engine'
import { ui } from '../i18n'
import { shortDate, fullDate } from '../format'
import { state } from '../store'
import { milestones, daysLeft } from '../deadlines'

const props = defineProps<{ route: Route; c: Case; lang: Lang }>()
const vars = computed(() => computeVars(props.route, props.c))
const sums = computed(() => {
  const v = vars.value
  const rows: { k: string; v: string }[] = []
  const L = (uz: string, ru: string) => (props.lang === 'uz' ? uz : ru)
  if (v.monthly) rows.push({ k: L('Oylik aliment', 'Алименты в месяц'), v: formatSum(v.monthly, props.lang) })
  if (v.debt) rows.push({ k: L('Qarz', 'Долг'), v: formatSum(v.debt, props.lang) })
  if (v.penalty) rows.push({ k: L('Neustoyka', 'Неустойка'), v: formatSum(v.penalty, props.lang) })
  if (v.compensation) rows.push({ k: L('Kompensatsiya', 'Компенсация'), v: formatSum(v.compensation, props.lang) })
  if (v.total && v.compensation) rows.push({ k: L('Jami', 'Всего'), v: formatSum(v.total, props.lang) })
  return rows
})
// court and limitation terms of this case, the same dates the cabinet calendar shows
const court = computed(() =>
  milestones(props.route, props.c)
    .filter((m) => m.kind === 'court' && daysLeft(m.date, m.clock) >= 0)
    .map((m) => ({ m, when: m.date.getFullYear() === new Date(props.c.clock).getFullYear() ? shortDate(m.date) : fullDate(m.date) })),
)
const events = computed(() => props.c.events.filter((e) => e.type !== 'started').slice().reverse())
const fmt = (iso: string) => shortDate(new Date(iso))
// number answers show the value next to the question
const label = (e: Case['events'][number]) => {
  const n = props.route.nodes.find((x) => x.id === e.nodeId)
  if (e.type === 'answered' && n?.kind === 'number' && n.field) {
    const v = props.c.answers[n.field]
    if (v !== undefined) return `${t(getNode(props.route, n.id).title, props.lang)} ${String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')} ${t(n.unit, props.lang)}`
  }
  return t(e.label, props.lang)
}
const kindLabel: Record<string, { uz: string; ru: string }> = {
  submitted: { uz: 'Topshirildi', ru: 'Подано' },
  responseReceived: { uz: 'Javob', ru: 'Ответ' },
  escalated: { uz: 'Eskalatsiya', ru: 'Эскалация' },
  handedOff: { uz: 'Mutaxassis', ru: 'Специалист' },
  timeSkipped: { uz: 'Vaqt', ru: 'Время' },
  answered: { uz: 'Javob berildi', ru: 'Ответ на вопрос' },
}
</script>

<template>
  <aside class="panel" :style="{ '--c': route.color }">
    <div class="head">
      <p class="h">{{ ui('caseCard', lang) }}</p>
      <span class="chip"><span class="sw"></span>{{ t(route.title, lang) }}</span>
    </div>
    <div v-if="state.sent.length" class="sent">
      <p class="h-small">{{ ui('sentTitle', lang) }}</p>
      <p v-for="s in state.sent" :key="s.ref" class="sent-row">
        <span class="stamp">{{ s.authority }}</span>
        <span>{{ s.ref }}, {{ fmt(s.at) }}</span>
      </p>
    </div>
    <dl v-if="sums.length" class="sums">
      <div v-for="r in sums" :key="r.k">
        <dt>{{ r.k }}</dt>
        <dd>{{ r.v }}</dd>
      </div>
    </dl>
    <div v-if="court.length" class="court">
      <p class="h-small">{{ lang === 'uz' ? 'Sud va daʼvo muddatlari' : 'Судебные сроки и давность' }}</p>
      <p v-for="x in court" :key="x.m.title.ru" class="court-row" :class="{ cond: x.m.conditional }">
        <span class="cd">{{ x.when }}</span>
        <span>{{ x.m.title[lang] }}</span>
      </p>
    </div>
    <p class="h">{{ ui('history', lang) }}</p>
    <ol v-if="events.length" class="events">
      <li v-for="(e, i) in events" :key="i" :class="`e-${e.type}`">
        <span class="d">{{ fmt(e.at) }}</span>
        <span class="what">
          <span class="type">{{ kindLabel[e.type]?.[lang] }}</span>
          {{ label(e) }}
        </span>
      </li>
    </ol>
    <p v-else class="empty">{{ ui('noEvents', lang) }}</p>
    <p class="note">{{ ui('prototype', lang) }}</p>
  </aside>
</template>

<style scoped>
.panel {
  display: grid;
  gap: 0.9rem;
  align-content: start;
  padding: 1.3rem;
  border-radius: var(--r-panel);
  border: 1px dashed var(--ink-faint);
  font-size: 0.9rem;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.h {
  font-weight: 700;
}
.sw {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--c);
}
.sums {
  margin: 0;
  display: grid;
  gap: 0.35rem;
  padding: 0.8rem 0;
  border-block: 1px solid var(--rule);
}
.sums div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}
.sums dt {
  color: var(--ink-soft);
}
.sums dd {
  margin: 0;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.events {
  list-style: none;
  margin: 0;
  padding: 0 0 0 0.9rem;
  display: grid;
  gap: 0.6rem;
  border-left: 3px solid var(--rule);
}
.events li {
  position: relative;
  display: grid;
  grid-template-columns: 3rem 1fr;
  gap: 0.4rem;
}
.events li::before {
  content: '';
  position: absolute;
  left: calc(-0.9rem - 6.5px);
  top: 0.45em;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--sheet);
  border: 2.5px solid var(--rule);
}
.events li:first-child::before {
  border-color: var(--c);
}
.e-submitted::before,
.e-escalated::before {
  background: var(--c) !important;
  border-color: var(--c) !important;
}
.d {
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
}
.type {
  display: block;
  font-size: 0.72rem;
  color: var(--ink-faint);
}
.court {
  padding-bottom: 0.8rem;
  border-bottom: 1px solid var(--rule);
}
.court-row {
  display: grid;
  grid-template-columns: 5.2rem 1fr;
  gap: 0.5rem;
  margin: 0.3rem 0 0;
  line-height: 1.35;
}
.court-row .cd {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.court-row.cond {
  color: var(--ink-soft);
}
.court-row.cond .cd {
  font-weight: 500;
}
.h-small {
  font-size: 0.78rem;
  color: var(--ink-faint);
  margin-bottom: 0.35rem;
}
.ai ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.ai li {
  display: inline-flex;
  gap: 0.3rem;
  font-size: 0.8rem;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  background: rgba(31, 138, 112, 0.1);
}
.ai li b {
  color: #145c4b;
  font-weight: 650;
}
.sent-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.85rem;
}
.stamp {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--seal);
  border: 1.5px solid var(--seal);
  border-radius: 4px;
  padding: 0 0.35rem;
  rotate: -3deg;
}
.empty,
.note {
  color: var(--ink-faint);
  font-size: 0.8rem;
}
</style>
