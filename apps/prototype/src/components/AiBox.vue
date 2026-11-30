<script setup lang="ts">
import { computed, ref } from 'vue'
import { t, type Lang } from '@huquqim/engine'
import { analyze, examples, type Analysis } from '../analyze'
import { openAnalyzed } from '../store'
import { routes } from '../routes'
import { ui } from '../i18n'

const props = defineProps<{ lang: Lang }>()
const emit = defineEmits<{ focusLine: [string | null] }>()

const text = ref('')
const phase = ref<'idle' | 'thinking' | 'done' | 'unknown'>('idle')
const result = ref<Analysis | null>(null)
const err = ref('')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function run() {
  if (text.value.trim().length < 8) {
    err.value = ui('aiEmpty', props.lang)
    return
  }
  err.value = ''
  phase.value = 'thinking'
  result.value = null
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) await sleep(1400)
  const a = analyze(text.value)
  result.value = a
  phase.value = a ? 'done' : 'unknown'
  emit('focusLine', a?.routeId ?? null)
}

function useExample(s: string) {
  text.value = s
  phase.value = 'idle'
  result.value = null
  err.value = ''
}
const route = computed(() => (result.value ? routes[result.value.routeId] : null))
</script>

<template>
  <div class="ai" :class="phase">
    <label class="ai-label" for="ai-text">{{ ui('aiLabel', lang) }}</label>
    <div class="field">
      <textarea
        id="ai-text"
        v-model="text"
        rows="3"
        :placeholder="ui('aiPlaceholder', lang)"
        :aria-invalid="!!err"
        :aria-describedby="err ? 'ai-err' : undefined"
        @input="err = ''"
        @keydown.ctrl.enter="run"
        @keydown.meta.enter="run"
      ></textarea>
      <div v-if="phase === 'thinking'" class="scan" aria-hidden="true"></div>
      <button class="go" :disabled="phase === 'thinking'" @click="run">
        <span>{{ phase === 'thinking' ? ui('aiThinking', lang) : ui('aiRun', lang) }}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
      </button>
    </div>
    <p v-if="err" id="ai-err" class="err">{{ err }}</p>
    <div v-if="phase === 'idle'" class="ex">
      <span>{{ ui('aiExamples', lang) }}</span>
      <button v-for="(e, i) in examples[lang]" :key="i" class="ex-chip" @click="useExample(e)">{{ e.length > 52 ? e.slice(0, 50) + '…' : e }}</button>
    </div>

    <div v-if="phase === 'done' && result && route" class="res" :style="{ '--c': route.color }" aria-live="polite">
      <p class="res-route"><span class="sw"></span>{{ t(route.title, lang) }}<span class="res-entry">{{ t(route.entries.find((e) => e.id === result!.entryId)!.title, lang) }}</span></p>
      <ul class="facts">
        <li v-for="(f, i) in result.facts" :key="'f' + i" :style="{ animationDelay: `${i * 0.12}s` }">
          <span class="k">{{ t(f.label, lang) }}</span>
          <span v-if="f.value" class="v">{{ typeof f.value === 'string' ? f.value : f.value[lang] }}</span>
        </li>
        <li v-for="(m, i) in result.missing" :key="'m' + i" class="miss" :style="{ animationDelay: `${(result.facts.length + i) * 0.12}s` }">
          <span class="k">{{ t(m, lang) }}</span>
          <span class="v">{{ ui('aiAsk', lang) }}</span>
        </li>
      </ul>
      <button class="btn" @click="openAnalyzed(result)">{{ ui('aiOpen', lang) }}</button>
    </div>
    <p v-if="phase === 'unknown'" class="unk">{{ ui('aiUnknown', lang) }}</p>
  </div>
</template>

<style scoped>
.ai {
  margin-top: 2rem;
  display: grid;
  gap: 0.6rem;
}
.ai-label {
  font-weight: 650;
}
.field {
  position: relative;
  border-radius: 16px;
  background: var(--sheet);
  border: 1.5px solid var(--ink);
  overflow: hidden;
  transition: border-color 0.2s;
}
.field:focus-within {
  border-color: var(--seal);
}
textarea {
  display: block;
  width: 100%;
  resize: none;
  border: 0;
  background: none;
  padding: 0.95rem 1rem 3.4rem;
  font: inherit;
  font-size: 1.02rem;
  line-height: 1.5;
  color: var(--ink);
  outline: none;
}
.go {
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 0;
  border-radius: 999px;
  padding: 0.55rem 1rem;
  background: var(--ink);
  color: var(--paper);
  font-weight: 650;
  cursor: pointer;
}
.go svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: var(--paper);
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.thinking .go svg {
  animation: nudge 0.8s ease-in-out infinite alternate;
}
@keyframes nudge {
  to {
    transform: translateX(4px);
  }
}
@keyframes spin {
  to {
    rotate: 360deg;
  }
}
.scan {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(59, 61, 191, 0.12), transparent);
  background-size: 40% 100%;
  background-repeat: no-repeat;
  animation: sweep 1.1s ease-in-out infinite;
}
@keyframes sweep {
  from {
    background-position: -40% 0;
  }
  to {
    background-position: 140% 0;
  }
}
.err {
  color: #b3261e;
  font-size: 0.85rem;
}
.ex {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  align-items: center;
  font-size: 0.82rem;
  color: var(--ink-faint);
}
.ex-chip {
  border: 1px solid var(--rule);
  background: var(--sheet);
  border-radius: 999px;
  padding: 0.25rem 0.7rem;
  font-size: 0.8rem;
  color: var(--ink-soft);
  cursor: pointer;
  text-align: left;
}
.ex-chip:hover {
  border-color: var(--ink-faint);
}
.res {
  display: grid;
  gap: 0.7rem;
  padding: 1rem 1.1rem;
  border-radius: 14px;
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-left: 6px solid var(--c);
  animation: rise 0.45s var(--ease) both;
}
@keyframes rise {
  from {
    opacity: 0;
    translate: 0 10px;
  }
}
.res-route {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  flex-wrap: wrap;
}
.res-entry {
  font-weight: 400;
  color: var(--ink-soft);
}
.sw {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--c);
}
.facts {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
  gap: 0.2rem 1.2rem;
}
.facts li {
  display: flex;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.3rem 0;
  border-bottom: 1px dotted var(--rule);
  font-size: 0.88rem;
  animation: rise 0.35s var(--ease) both;
}
.facts .k {
  color: var(--ink-soft);
}
.facts .v {
  font-weight: 650;
}
.facts li.miss .v {
  color: var(--ink-faint);
  font-weight: 400;
}
.res .btn {
  justify-self: start;
}
.unk {
  font-size: 0.9rem;
  color: var(--ink-soft);
}
</style>
