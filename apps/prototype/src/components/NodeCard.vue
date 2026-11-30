<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { addDays, getNode, t, textVars, type Case, type Lang, type Route } from '@huquqim/engine'
import { act, stepBack, warp, state } from '../store'
import { ui } from '../i18n'
import DocSheet from './DocSheet.vue'
import SpecialistPicker from './SpecialistPicker.vue'
import BasisLinks from './BasisLinks.vue'
import { longDate } from '../format'
import AutoFill from './AutoFill.vue'
import SendPanel from './SendPanel.vue'
import { fillValues } from '../profile'
import { byAuthority } from '../integrations'

const props = defineProps<{ route: Route; c: Case; lang: Lang }>()
const node = computed(() => getNode(props.route, props.c.currentNodeId))
const vars = computed(() => textVars(props.route, props.c))
const tx = (l: Parameters<typeof t>[0]) => t(l, props.lang, vars.value)

// number input
const raw = ref('')
const err = ref('')
const inputEl = ref<HTMLInputElement | null>(null)
const pretty = (s: string) => s.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
function onInput(e: Event) {
  raw.value = pretty((e.target as HTMLInputElement).value)
  err.value = ''
}
function submitNumber() {
  const v = Number(raw.value.replace(/\D/g, ''))
  const n = node.value
  if (!raw.value || Number.isNaN(v)) return (err.value = ui('enterNumber', props.lang))
  if (n.min !== undefined && v < n.min) return (err.value = `${ui('minError', props.lang)} ${n.min}`)
  if (n.max !== undefined && v > n.max) return (err.value = `${ui('maxError', props.lang)} ${n.max}`)
  act({ value: v })
}

// specialist choice
const picked = ref<string | null>(null)
const pickErr = ref('')

// checklist ticks on action nodes
const ticks = ref<boolean[]>([])

const cardEl = ref<HTMLElement | null>(null)
watch(
  () => props.c.currentNodeId,
  async () => {
    raw.value = ''
    err.value = ''
    picked.value = null
    pickErr.value = ''
    ticks.value = []
    await nextTick()
    cardEl.value?.focus({ preventScroll: true })
    if (cardEl.value && cardEl.value.getBoundingClientRect().top < 0) cardEl.value.scrollIntoView({ block: 'start', behavior: 'smooth' })
    inputEl.value?.focus()
  },
)

// deadlines on wait and action nodes
const DAY = 86400000
// the deadline counts from the moment this step started, time skips excluded
const since = computed(() => [...props.c.events].reverse().find((e) => e.type !== 'timeSkipped')?.at ?? props.c.clock)
const due = computed(() => (node.value.deadline ? addDays(since.value, node.value.deadline.days, node.value.deadline.unit) : null))
const daysLeft = computed(() => (due.value ? Math.ceil((due.value.getTime() - new Date(props.c.clock).getTime()) / DAY) : null))
const overdue = computed(() => daysLeft.value !== null && daysLeft.value <= 0)
const ticksTotal = computed(() => node.value.deadline?.days ?? 0)
const ticksDone = computed(() => Math.min(ticksTotal.value, ticksTotal.value - Math.max(daysLeft.value ?? 0, 0)))
const fmtDate = (d: Date) => longDate(d, props.lang)

const authority = computed(() => (node.value.authority ? props.route.authorities[node.value.authority] : null))
const basisIds = computed(() => [...new Set([...(node.value.legalBasisIds ?? []), ...(node.value.deadline ? [node.value.deadline.legalBasisId] : [])])])
const integrated = computed(() => !!(node.value.authority && byAuthority[node.value.authority]))
const fills = computed(() => fillValues(state.profile, props.route, props.c, props.lang))
const autofill = ref<InstanceType<typeof AutoFill> | null>(null)
const isDocNode = computed(() => !!node.value.documentId && (node.value.kind === 'action' || node.value.kind === 'escalation'))

function choose(id: string) {
  if (node.value.kind === 'specialist' && !picked.value) {
    pickErr.value = ui('pickFirst', props.lang)
    return
  }
  act({ optionId: id })
}
const printDoc = () => window.print()
const lawyerOption = computed(() => props.route.nodes.find((n) => n.kind === 'specialist' && n.specialistKind === 'lawyer'))
</script>

<template>
  <section ref="cardEl" class="card" :class="`k-${node.kind}`" :style="{ '--c': route.color }" tabindex="-1" aria-live="polite">
    <Transition name="swap" mode="out-in">
      <div :key="node.id" class="inner">
        <button v-if="c.trail.length > 1" class="back" @click="stepBack()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H8M12 6l-6 6 6 6" /></svg>
          {{ ui('back', lang) }}
        </button>

        <h2 class="title">{{ tx(node.title) }}</h2>
        <p v-if="node.body" class="body">{{ tx(node.body) }}</p>

        <!-- deadline for actions and waits -->
        <div v-if="node.deadline && (node.kind === 'wait' || node.kind === 'escalation')" class="clock" :class="{ late: overdue }">
          <div class="clock-head">
            <span>{{ tx(node.deadline.label) }}: <b>{{ node.deadline.days }} {{ node.deadline.unit === 'working' ? ui('workingDays', lang) : ui('calendarDays', lang) }}</b></span>
            <span v-if="due">{{ ui('deadlineDate', lang) }} {{ fmtDate(due) }}</span>
          </div>
          <div class="days" aria-hidden="true">
            <span v-for="i in ticksTotal" :key="i" :class="{ gone: i <= ticksDone }" :style="{ transitionDelay: `${i * 25}ms` }"></span>
          </div>
          <p v-if="overdue" class="late-msg">{{ ui('overdue', lang) }}</p>
          <p v-else-if="daysLeft !== null && node.kind === 'wait'" class="left"><b>{{ daysLeft }}</b> {{ ui('daysLeft', lang) }}</p>
          <button v-if="node.kind === 'wait' && !overdue && daysLeft !== null" class="warp" @click="warp(daysLeft + 1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6v12l8-6zM12 6v12l8-6z" /></svg>
            {{ ui('skipTime', lang) }}
            <small>{{ ui('skipNote', lang) }}</small>
          </button>
        </div>

        <!-- number -->
        <form v-if="node.kind === 'number'" class="num" @submit.prevent="submitNumber" novalidate>
          <label class="sr-only" :for="`f-${node.id}`">{{ tx(node.title) }}</label>
          <div class="num-field" :class="{ bad: err }">
            <input :id="`f-${node.id}`" ref="inputEl" :value="raw" inputmode="numeric" autocomplete="off" placeholder="0" @input="onInput" :aria-invalid="!!err" :aria-describedby="err ? `e-${node.id}` : undefined" />
            <span class="unit">{{ tx(node.unit) }}</span>
          </div>
          <p v-if="err" :id="`e-${node.id}`" class="err">{{ err }}</p>
          <button class="btn" type="submit">{{ ui('next', lang) }}</button>
        </form>

        <!-- action / escalation details -->
        <div v-if="authority" class="where">
          <div>
            <p class="k">{{ ui('whereTo', lang) }}</p>
            <p class="v">{{ tx(authority.name) }}</p>
          </div>
          <div>
            <p class="k">{{ ui('howTo', lang) }}</p>
            <p class="v small">{{ tx(authority.howToSubmit) }}
              <a v-if="authority.onlineUrl" :href="authority.onlineUrl" target="_blank" rel="noopener">{{ authority.onlineUrl.replace('https://', '') }}</a>
            </p>
          </div>
          <div v-if="node.deadline && node.kind === 'action'">
            <p class="k">{{ tx(node.deadline.label) }}</p>
            <p class="v">{{ node.deadline.days }} {{ node.deadline.unit === 'working' ? ui('workingDays', lang) : ui('calendarDays', lang) }}</p>
          </div>
        </div>

        <ul v-if="node.steps?.length" class="steps" :aria-label="ui('checklist', lang)">
          <li v-for="(s, i) in node.steps" :key="i">
            <label>
              <input type="checkbox" v-model="ticks[i]" />
              <span class="box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7" /></svg></span>
              <span>{{ tx(s) }}</span>
            </label>
          </li>
        </ul>

        <AutoFill v-if="isDocNode" ref="autofill" :lang="lang" class="no-print" />

        <div v-if="isDocNode && node.documentId" class="docwrap">
          <div class="print-target">
            <DocSheet :key="Object.keys(state.profile).length" :route="route" :doc-id="node.documentId" :lang="lang" :vars="vars" :fills="fills" />
          </div>
          <div class="doc-actions no-print">
            <button class="btn ghost small" @click="printDoc">
              <svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
              {{ ui('download', lang) }}
            </button>
            <button v-if="lawyerOption && node.kind === 'action'" class="btn ghost small" @click="$emit('lawyer')">{{ ui('connectLawyer', lang) }}</button>
            <span class="disc">{{ ui('disclaimer', lang) }}</span>
          </div>
        </div>

        <SendPanel v-if="isDocNode && integrated" :route="route" :node="node" :lang="lang" class="no-print" @need-fill="autofill?.fill()" />

        <SpecialistPicker v-if="node.kind === 'specialist' && node.specialistKind" v-model="picked" :kind="node.specialistKind" :lang="lang" @update:model-value="pickErr = ''" />
        <p v-if="pickErr" class="err">{{ pickErr }}</p>

        <!-- options -->
        <ul v-if="node.options?.length" class="opts" :class="{ branch: node.kind === 'path', alert: overdue }">
          <li v-for="(o, oi) in node.options" :key="o.id" :class="{ rec: o.recommended, primary: oi === 0 && !integrated && (node.kind === 'action' || node.kind === 'escalation') }">
            <button class="opt" @click="choose(o.id)">
              <span class="o-main">
                <span class="o-label">{{ integrated && oi === 0 && isDocNode ? ui('manualSubmitted', lang) : tx(o.label) }}</span>
                <span v-if="o.hint" class="o-hint">{{ tx(o.hint) }}</span>
              </span>
              <span v-if="o.recommended || o.term" class="o-side">
                <span v-if="o.recommended" class="rec-badge">{{ ui('recommended', lang) }}</span>
                <span v-if="o.term" class="chip">{{ tx(o.term) }}</span>
              </span>
            </button>
          </li>
        </ul>

        <BasisLinks v-if="basisIds.length" :route="route" :ids="basisIds" :lang="lang" />
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.card {
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-radius: var(--r-panel);
  padding: clamp(1.25rem, 3vw, 2.2rem);
  outline: none;
}
.inner {
  display: grid;
  gap: 1.1rem;
}
.back {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 0;
  background: none;
  padding: 0.2rem 0;
  color: var(--ink-soft);
  font-size: 0.875rem;
  cursor: pointer;
}
.back svg,
.ico,
.warp svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.title {
  font-size: var(--step-2);
  letter-spacing: -0.03em;
  max-width: 24ch;
}
.k-path .title {
  font-size: var(--step-3);
  max-width: 18ch;
}
.body {
  color: var(--ink-soft);
  font-size: 1.05rem;
  max-width: 58ch;
}

.num {
  display: grid;
  gap: 0.8rem;
  justify-items: start;
}
.num-field {
  display: flex;
  align-items: baseline;
  gap: 0.6rem;
  border-bottom: 3px solid var(--ink);
  padding-bottom: 0.2rem;
  transition: border-color 0.2s;
}
.num-field:focus-within {
  border-color: var(--c);
}
.num-field.bad {
  border-color: #b3261e;
}
.num-field input {
  width: min(12ch, 60vw);
  border: 0;
  background: none;
  font: 700 var(--step-3) var(--sans);
  letter-spacing: -0.03em;
  color: var(--ink);
  outline: none;
  font-variant-numeric: tabular-nums;
}
.unit {
  font-size: 1.1rem;
  color: var(--ink-soft);
  font-weight: 600;
}
.err {
  color: #b3261e;
  font-size: 0.875rem;
}

.opts {
  list-style: none;
  margin: 0.4rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.55rem;
}
.opt {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  text-align: left;
  padding: 0.95rem 1.1rem;
  min-height: 56px;
  border: 1.5px solid var(--rule);
  border-radius: 12px;
  background: var(--paper);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}
.opt:hover {
  border-color: var(--ink);
  background: var(--sheet);
}
.o-main {
  display: grid;
  gap: 0.1rem;
}
.o-label {
  font-weight: 650;
  font-size: 1.02rem;
}
.o-hint {
  font-size: 0.875rem;
  color: var(--ink-soft);
  line-height: 1.4;
}
.o-side {
  display: flex;
  gap: 0.4rem;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.rec-badge {
  font-size: 0.75rem;
  font-weight: 650;
  color: var(--c);
  border: 1.5px solid var(--c);
  border-radius: 999px;
  padding: 0.1rem 0.55rem;
}
.rec .opt {
  border-color: var(--c);
}
.primary .opt {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--paper);
}
.primary .opt:hover {
  background: #26314f;
}

/* path: options drawn as branches leaving one track */
.branch {
  position: relative;
  padding-left: 2.2rem;
  gap: 0.8rem;
}
.branch::before {
  content: '';
  position: absolute;
  left: 0.55rem;
  top: -0.6rem;
  bottom: 1.9rem;
  width: 5px;
  border-radius: 3px;
  background: var(--c);
}
.branch li {
  position: relative;
}
.branch li::before {
  content: '';
  position: absolute;
  left: -1.65rem;
  top: calc(50% - 1.15rem);
  width: 1.65rem;
  height: 1.15rem;
  border: 5px solid var(--c);
  border-top: 0;
  border-right: 0;
  border-bottom-left-radius: 14px;
  opacity: 0.35;
}
.branch li.rec::before {
  opacity: 1;
}
.alert .opt {
  border-color: var(--c);
}

.clock {
  border: 1.5px solid var(--rule);
  border-radius: 14px;
  padding: 1rem 1.1rem;
  display: grid;
  gap: 0.7rem;
  background: var(--paper);
}
.clock.late {
  border-color: var(--c);
}
.clock-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.9rem;
  color: var(--ink-soft);
}
.days {
  display: flex;
  gap: 3px;
}
.days span {
  flex: 1;
  height: 22px;
  border-radius: 3px;
  background: var(--rule);
  opacity: 0.55;
  transition: background-color 0.3s, opacity 0.3s;
}
.days span.gone {
  background: var(--c);
  opacity: 1;
}
.left b {
  font-size: var(--step-2);
  letter-spacing: -0.03em;
}
.late-msg {
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--c);
}
.warp {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.2rem 0.5rem;
  border: 1.5px dashed var(--ink-faint);
  background: none;
  border-radius: 10px;
  padding: 0.55rem 0.9rem;
  cursor: pointer;
  font-weight: 650;
}
.warp:hover {
  border-color: var(--ink);
}
.warp small {
  width: 100%;
  font-weight: 400;
  font-size: 0.75rem;
  color: var(--ink-faint);
}

.where {
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: 1rem 1.5rem;
  padding: 1rem 1.1rem;
  border-radius: 14px;
  background: var(--paper);
  border: 1px solid var(--rule);
}
.where .k {
  font-size: 0.78rem;
  color: var(--ink-faint);
  margin-bottom: 0.2rem;
}
.where .v {
  font-weight: 650;
  line-height: 1.35;
}
.where .v.small {
  font-weight: 400;
  font-size: 0.9rem;
  color: var(--ink-soft);
}

.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}
.steps label {
  display: flex;
  gap: 0.7rem;
  align-items: flex-start;
  cursor: pointer;
  font-size: 0.95rem;
}
.steps input {
  position: absolute;
  opacity: 0;
}
.box {
  flex: none;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  border: 1.5px solid var(--ink-faint);
  border-radius: 6px;
  display: grid;
  place-items: center;
  transition: background-color 0.2s, border-color 0.2s;
}
.box svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: var(--paper);
  stroke-width: 2.4;
  stroke-dasharray: 16;
  stroke-dashoffset: 16;
  transition: stroke-dashoffset 0.3s var(--ease);
}
.steps input:checked + .box {
  background: var(--c);
  border-color: var(--c);
}
.steps input:checked + .box svg {
  stroke-dashoffset: 0;
}
.steps input:focus-visible + .box {
  outline: 2.5px solid var(--seal);
  outline-offset: 2px;
}

.docwrap {
  display: grid;
  gap: 0.8rem;
  padding: 1.2rem;
  margin: 0 calc(-1 * clamp(0.4rem, 1.5vw, 1rem));
  background: var(--paper-deep);
  border-radius: 14px;
}
.docwrap :deep(.sheet) {
  margin-inline: auto;
  animation: slip 0.7s var(--ease) both;
}
@keyframes slip {
  from {
    opacity: 0;
    translate: 0 28px;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}
.doc-actions {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
}
.disc {
  font-size: 0.78rem;
  color: var(--ink-faint);
  flex-basis: 100%;
  text-align: center;
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s var(--ease), translate 0.35s var(--ease);
}
.swap-enter-from {
  opacity: 0;
  translate: 24px 0;
}
.swap-leave-to {
  opacity: 0;
  translate: -24px 0;
}

@media (max-width: 640px) {
  .docwrap {
    margin: 0;
    padding: 0.6rem;
  }
  .where {
    grid-template-columns: 1fr;
  }
  .opt {
    flex-direction: column;
    align-items: flex-start;
  }
  .o-side {
    justify-content: flex-start;
  }
}
</style>
