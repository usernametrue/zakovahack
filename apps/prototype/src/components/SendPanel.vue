<script setup lang="ts">
import { computed, ref } from 'vue'
import { t, type Lang, type Route, type RouteNode } from '@huquqim/engine'
import { act, state } from '../store'
import { byAuthority } from '../integrations'
import { ui } from '../i18n'

const props = defineProps<{ route: Route; node: RouteNode; lang: Lang }>()
const emit = defineEmits<{ needFill: [] }>()

const integ = computed(() => (props.node.authority ? byAuthority[props.node.authority] : undefined))
const step = ref(-1)
const ref_ = ref('')
const steps = computed(() => [
  ui('sendStepFill', props.lang),
  ui('sendStepSign', props.lang),
  ui('sendStepSend', props.lang).replace('{s}', integ.value?.system ?? ''),
  `${ui('sendStepOk', props.lang)} ${ref_.value}`,
])
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Simulated hand-off to the state system: fill, sign, send, registration number
async function send() {
  if (step.value >= 0) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms: number) => (reduce ? Promise.resolve() : sleep(ms))
  if (!Object.keys(state.profile).length) emit('needFill')
  ref_.value = `DEMO-${Math.floor(100000 + Math.random() * 899999)}`
  for (let i = 0; i < 4; i++) {
    step.value = i
    await wait(i === 0 ? 1300 : 750)
  }
  await wait(900)
  state.sent.push({ nodeId: props.node.id, authority: integ.value!.system, at: state.case!.clock, ref: ref_.value })
  const first = props.node.options?.[0]
  if (first) {
    act({ optionId: first.id })
    const ev = state.case!.events[state.case!.events.length - 1]
    const sys = integ.value!.system
    ev.label = { uz: `${sys} orqali yuborildi, ${ref_.value}`, ru: `Отправлено через ${sys}, ${ref_.value}` }
  }
}
</script>

<template>
  <div v-if="integ" class="send" :style="{ '--c': route.color }">
    <button v-if="step < 0" class="go" @click="send">
      <span class="go-main">{{ ui('sendVia', lang).replace('{s}', integ.system) }}</span>
      <span class="go-sub">{{ t(integ.what, lang) }}, {{ ui('sendSub', lang) }}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2-6z" /></svg>
    </button>
    <ol v-else class="track" aria-live="polite">
      <li v-for="(s, i) in steps" :key="i" :class="{ on: i <= step, cur: i === step }">
        <span class="dot"></span>
        <span>{{ s }}</span>
      </li>
    </ol>
    <p class="demo">{{ ui('sendDemo', lang) }}</p>
  </div>
</template>

<style scoped>
.send {
  display: grid;
  gap: 0.5rem;
}
.go {
  position: relative;
  display: grid;
  gap: 0.15rem;
  text-align: left;
  padding: 1rem 3.5rem 1rem 1.2rem;
  border: 0;
  border-radius: 14px;
  background: var(--ink);
  color: var(--paper);
  cursor: pointer;
  transition: background-color 0.2s;
}
.go:hover {
  background: #26314f;
}
.go-main {
  font-weight: 700;
  font-size: 1.08rem;
}
.go-sub {
  font-size: 0.84rem;
  color: #b9c0cf;
}
.go svg {
  position: absolute;
  right: 1.2rem;
  top: 50%;
  translate: 0 -50%;
  width: 24px;
  fill: var(--c);
  transition: translate 0.3s var(--ease);
}
.go:hover svg {
  translate: 4px -50%;
}
.track {
  list-style: none;
  margin: 0;
  padding: 1rem 1.2rem;
  border-radius: 14px;
  background: var(--ink);
  color: #8f97aa;
  display: grid;
  gap: 0.55rem;
}
.track li {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  transition: color 0.3s;
}
.track li.on {
  color: var(--paper);
}
.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #59627a;
  transition: background-color 0.3s, border-color 0.3s;
}
.on .dot {
  background: var(--c);
  border-color: var(--c);
}
.cur .dot {
  animation: blink 0.8s ease-in-out infinite alternate;
}
@keyframes blink {
  to {
    opacity: 0.35;
  }
}
.demo {
  font-size: 0.75rem;
  color: var(--ink-faint);
}
</style>
