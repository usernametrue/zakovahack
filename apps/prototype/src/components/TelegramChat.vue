<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { getNode, t, textVars, type Case, type Lang, type Route } from '@huquqim/engine'
import { act, warp } from '../store'
import { ui } from '../i18n'

const props = defineProps<{ route: Route; c: Case; lang: Lang }>()
const vars = computed(() => textVars(props.route, props.c))
const tx = (l: Parameters<typeof t>[0]) => t(l, props.lang, vars.value)

type Msg = { from: 'bot' | 'me'; text: string; doc?: string; note?: boolean }
const messages = computed<Msg[]>(() => {
  const out: Msg[] = []
  const answered = props.c.events.filter((e) => e.type !== 'started')
  for (const e of answered) {
    if (e.type === 'timeSkipped') {
      out.push({ from: 'bot', text: t(e.label, props.lang), note: true })
      continue
    }
    const n = getNode(props.route, e.nodeId)
    out.push({ from: 'bot', text: tx(n.title) + (n.body ? `\n\n${tx(n.body)}` : ''), doc: n.documentId ? tx(props.route.documents[n.documentId].title) : undefined })
    const val = n.field ? props.c.answers[n.field] : undefined
    out.push({ from: 'me', text: n.kind === 'number' && val !== undefined ? `${String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${tx(n.unit)}` : t(e.label, props.lang) })
  }
  const cur = getNode(props.route, props.c.currentNodeId)
  out.push({ from: 'bot', text: tx(cur.title) + (cur.body ? `\n\n${tx(cur.body)}` : ''), doc: cur.documentId ? tx(props.route.documents[cur.documentId].title) : undefined })
  return out
})
const current = computed(() => getNode(props.route, props.c.currentNodeId))

const draft = ref('')
const err = ref('')
function send() {
  const v = Number(draft.value.replace(/\D/g, ''))
  if (!draft.value || Number.isNaN(v)) return (err.value = ui('enterNumber', props.lang))
  const n = current.value
  if (n.min !== undefined && v < n.min) return (err.value = `${ui('minError', props.lang)} ${n.min}`)
  if (n.max !== undefined && v > n.max) return (err.value = `${ui('maxError', props.lang)} ${n.max}`)
  err.value = ''
  draft.value = ''
  act({ value: v })
}

const scroller = ref<HTMLElement | null>(null)
watch(
  () => messages.value.length,
  async () => {
    await nextTick()
    scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' })
  },
  { immediate: true },
)
</script>

<template>
  <div class="phone" :style="{ '--c': route.color }">
    <div class="chat-head">
      <span class="ava" aria-hidden="true">
        <svg viewBox="0 0 32 32"><path d="M6 22h7a4 4 0 0 0 4-4v-4a4 4 0 0 1 4-4h5" fill="none" stroke="var(--c)" stroke-width="3" stroke-linecap="round" /></svg>
      </span>
      <span>
        <b>{{ ui('botName', lang) }}</b>
        <small>{{ ui('botOnline', lang) }}</small>
      </span>
    </div>
    <div ref="scroller" class="feed" aria-live="polite">
      <TransitionGroup name="msg">
        <div v-for="(m, i) in messages" :key="i" class="msg" :class="[m.from, { note: m.note }]">
          <p>{{ m.text }}</p>
          <div v-if="m.doc" class="file">
            <span class="fi" aria-hidden="true">PDF</span>
            <span>{{ m.doc }}<small>{{ ui('docFile', lang) }}</small></span>
          </div>
        </div>
      </TransitionGroup>
    </div>
    <div class="kb">
      <template v-if="current.kind === 'number'">
        <form class="compose" @submit.prevent="send" novalidate>
          <input v-model="draft" inputmode="numeric" :placeholder="ui('typeNumber', lang)" :aria-label="ui('typeNumber', lang)" />
          <button type="submit" :aria-label="ui('send', lang)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2-6z" /></svg>
          </button>
        </form>
        <p v-if="err" class="err">{{ err }}</p>
      </template>
      <template v-else>
        <button v-if="current.kind === 'wait'" class="key dashed" @click="warp(current.deadline?.days ? current.deadline.days + 1 : 7)">{{ ui('skipTime', lang) }}</button>
        <button v-for="o in current.options" :key="o.id" class="key" @click="act({ optionId: o.id })">{{ tx(o.label) }}</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.phone {
  width: min(390px, 100%);
  height: 720px;
  margin-inline: auto;
  display: grid;
  grid-template-rows: auto 1fr auto;
  border-radius: 34px;
  border: 10px solid var(--ink);
  background: #dfe5dc;
  overflow: hidden;
}
.chat-head {
  display: flex;
  gap: 0.7rem;
  align-items: center;
  padding: 0.7rem 1rem;
  background: var(--sheet);
  border-bottom: 1px solid var(--rule);
}
.chat-head small {
  display: block;
  color: var(--ink-faint);
  font-size: 0.75rem;
}
.ava {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--ink);
  display: grid;
  place-items: center;
}
.ava svg {
  width: 24px;
}
.feed {
  overflow-y: auto;
  padding: 1rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  background-image: radial-gradient(rgba(23, 32, 58, 0.07) 1px, transparent 1px);
  background-size: 14px 14px;
}
.msg {
  max-width: 84%;
  padding: 0.55rem 0.8rem;
  border-radius: 14px;
  font-size: 0.9rem;
  line-height: 1.42;
  white-space: pre-line;
}
.bot {
  align-self: flex-start;
  background: var(--sheet);
  border-bottom-left-radius: 4px;
}
.me {
  align-self: flex-end;
  background: var(--ink);
  color: var(--paper);
  border-bottom-right-radius: 4px;
}
.note {
  align-self: center;
  background: rgba(23, 32, 58, 0.55);
  color: #fff;
  font-size: 0.75rem;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
}
.file {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  margin-top: 0.5rem;
  padding: 0.5rem;
  border-radius: 10px;
  background: var(--paper);
  font-size: 0.82rem;
  font-weight: 600;
  white-space: normal;
}
.file small {
  display: block;
  font-weight: 400;
  color: var(--ink-faint);
}
.fi {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--c);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
}
.kb {
  display: grid;
  gap: 0.35rem;
  padding: 0.6rem;
  background: var(--sheet);
  border-top: 1px solid var(--rule);
  max-height: 260px;
  overflow-y: auto;
}
.key {
  min-height: 44px;
  border: 0;
  border-radius: 10px;
  background: var(--paper-deep);
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  padding: 0.5rem;
}
.key:hover {
  background: var(--rule);
}
.key.dashed {
  background: none;
  border: 1.5px dashed var(--ink-faint);
}
.compose {
  display: flex;
  gap: 0.4rem;
}
.compose input {
  flex: 1;
  font: inherit;
  padding: 0.6rem 0.9rem;
  border-radius: 999px;
  border: 1.5px solid var(--rule);
  background: var(--paper);
}
.compose button {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  background: var(--c);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.compose svg {
  width: 20px;
  fill: #fff;
}
.err {
  color: #b3261e;
  font-size: 0.8rem;
  padding-left: 0.5rem;
}
.msg-enter-active {
  transition: opacity 0.3s var(--ease), translate 0.35s var(--ease);
}
.msg-enter-from {
  opacity: 0;
  translate: 0 12px;
}
@media (max-width: 480px) {
  .phone {
    height: 78vh;
    border-width: 6px;
    border-radius: 24px;
  }
}
</style>
