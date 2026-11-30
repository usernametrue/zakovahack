<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '@huquqim/engine'
import { state } from '../store'
import { sampleProfile, sources, type Source } from '../profile'
import { ui } from '../i18n'

defineProps<{ lang: Lang }>()
const running = ref(false)
const shown = ref<string[]>([])
const filled = computed(() => Object.keys(state.profile).length > 0)
const usedSources = computed(() => [...new Set(Object.keys(state.profile).map((k) => sampleProfile[k]?.source))].filter(Boolean) as Source[])

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Fills the profile field by field so the person sees where each value comes from
async function fill() {
  if (running.value) return
  running.value = true
  shown.value = []
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  for (const k of Object.keys(sampleProfile)) {
    shown.value.push(k)
    if (!reduce) await sleep(70)
  }
  const p: typeof state.profile = {}
  for (const [k, v] of Object.entries(sampleProfile)) p[k] = v.value
  state.profile = p
  running.value = false
}
function clear() {
  state.profile = {}
  shown.value = []
}
defineExpose({ fill })
</script>

<template>
  <div class="af" :class="{ done: filled }">
    <template v-if="!filled">
      <div class="af-head">
        <div>
          <p class="af-title">{{ ui('afTitle', lang) }}</p>
          <p class="af-sub">{{ ui('afSub', lang) }}</p>
        </div>
        <button class="btn small" :disabled="running" @click="fill">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>
          {{ ui('afButton', lang) }}
        </button>
      </div>
      <ul v-if="shown.length" class="stream" aria-live="polite">
        <li v-for="k in shown" :key="k">
          <span class="src">{{ sources[sampleProfile[k].source][lang] }}</span>
          <span class="k">{{ sampleProfile[k].title[lang] }}</span>
        </li>
      </ul>
    </template>
    <div v-else class="af-done">
      <svg viewBox="0 0 24 24" aria-hidden="true" class="ok"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      <span>
        <b>{{ Object.keys(state.profile).length }} {{ ui('afFilled', lang) }}</b>
        {{ usedSources.map((s) => sources[s][lang]).join(', ') }}
        <span class="sample">{{ ui('afSample', lang) }}</span>
      </span>
      <button class="link" @click="clear">{{ ui('afClear', lang) }}</button>
    </div>
  </div>
</template>

<style scoped>
.af {
  border: 1.5px dashed rgba(31, 138, 112, 0.55);
  border-radius: 14px;
  padding: 0.9rem 1rem;
  background: rgba(31, 138, 112, 0.05);
}
.af.done {
  border-style: solid;
  border-color: rgba(31, 138, 112, 0.35);
}
.af-head {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}
.af-title {
  font-weight: 700;
}
.af-sub {
  font-size: 0.88rem;
  color: var(--ink-soft);
}
.btn .ico {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}
.btn[disabled] {
  opacity: 0.6;
  cursor: progress;
}
.stream {
  list-style: none;
  margin: 0.8rem 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.stream li {
  display: inline-flex;
  gap: 0.35rem;
  align-items: center;
  font-size: 0.78rem;
  padding: 0.15rem 0.55rem 0.15rem 0.2rem;
  border-radius: 999px;
  background: var(--sheet);
  border: 1px solid rgba(31, 138, 112, 0.3);
  animation: pop 0.35s var(--ease) both;
}
.src {
  font-size: 0.68rem;
  font-weight: 700;
  color: #fff;
  background: #1f8a70;
  border-radius: 999px;
  padding: 0.05rem 0.45rem;
}
@keyframes pop {
  from {
    opacity: 0;
    translate: 0 6px;
  }
}
.af-done {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  font-size: 0.9rem;
  flex-wrap: wrap;
}
.ok {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: #1f8a70;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 24;
  animation: tick 0.5s var(--ease) both;
}
@keyframes tick {
  from {
    stroke-dashoffset: 24;
  }
}
.sample {
  margin-left: 0.3rem;
  font-size: 0.72rem;
  color: var(--seal);
  font-weight: 650;
}
.link {
  margin-left: auto;
  border: 0;
  background: none;
  color: var(--ink-soft);
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.82rem;
}
</style>
