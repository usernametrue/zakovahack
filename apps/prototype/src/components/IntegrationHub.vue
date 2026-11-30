<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '@huquqim/engine'
import { hub } from '../integrations'
import { ui } from '../i18n'

defineProps<{ lang: Lang }>()
const active = ref<string | null>(null)
const R = 205
const nodes = computed(() =>
  hub.map((h, i) => {
    const a = (i / hub.length) * Math.PI * 2 - Math.PI / 2
    return { ...h, x: 300 + Math.cos(a) * R, y: 260 + Math.sin(a) * R * 0.82, i }
  }),
)
</script>

<template>
  <div class="hubwrap">
    <svg viewBox="0 0 600 520" class="hub" role="img" :aria-label="ui('hubTitle', lang)">
      <g v-for="n in nodes" :key="'l' + n.id" class="link" :class="{ on: active === n.id, off: active && active !== n.id }">
        <line x1="300" y1="260" :x2="n.x" :y2="n.y" class="base" />
        <line x1="300" y1="260" :x2="n.x" :y2="n.y" class="flow" :style="{ animationDelay: `${n.i * -0.37}s` }" />
      </g>
      <g class="core">
        <circle cx="300" cy="260" r="62" class="core-ring" />
        <circle cx="300" cy="260" r="50" class="core-fill" />
        <path d="M276 274h11a6 6 0 0 0 6-6v-16a6 6 0 0 1 6-6h25" class="core-line" />
        <circle cx="293" cy="260" r="4.5" class="core-dot" />
      </g>
      <g
        v-for="n in nodes"
        :key="n.id"
        class="node"
        :class="{ on: active === n.id }"
        tabindex="0"
        @mouseenter="active = n.id"
        @mouseleave="active = null"
        @focus="active = n.id"
        @blur="active = null"
      >
        <rect :x="n.x - 68" :y="n.y - 20" width="136" height="40" rx="20" />
        <text :x="n.x" :y="n.y + 5" text-anchor="middle">{{ n.name }}</text>
      </g>
    </svg>
    <ul class="list">
      <li v-for="n in nodes" :key="n.id" :class="{ on: active === n.id }" @mouseenter="active = n.id" @mouseleave="active = null">
        <b>{{ n.name }}</b>
        <span>{{ n.does[lang] }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.hubwrap {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 2rem;
  align-items: center;
  margin-top: 2rem;
}
.hub {
  width: 100%;
  height: auto;
  overflow: visible;
}
.base {
  stroke: #3a4560;
  stroke-width: 2;
}
.flow {
  stroke: var(--alimony);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 6 26;
  animation: flow 1.6s linear infinite;
}
@keyframes flow {
  to {
    stroke-dashoffset: -64;
  }
}
.link {
  transition: opacity 0.3s;
}
.link.off {
  opacity: 0.25;
}
.link.on .flow {
  stroke: var(--salary);
  stroke-width: 4;
}
.core-ring {
  fill: none;
  stroke: var(--alimony);
  stroke-width: 2;
  stroke-dasharray: 4 6;
  transform-origin: 300px 260px;
  animation: turn 20s linear infinite;
}
@keyframes turn {
  to {
    rotate: 360deg;
  }
}
.core-fill {
  fill: var(--paper);
}
.core-line {
  fill: none;
  stroke: var(--alimony);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.core-dot {
  fill: var(--ink);
}
.node {
  cursor: default;
  outline: none;
}
.node rect {
  fill: #222c48;
  stroke: #3a4560;
  stroke-width: 1.5;
  transition: fill 0.25s, stroke 0.25s;
}
.node text {
  font: 650 14px var(--sans);
  fill: var(--paper);
}
.node.on rect,
.node:focus-visible rect {
  fill: var(--salary);
  stroke: var(--salary);
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.15rem;
}
.list li {
  display: grid;
  grid-template-columns: 10rem 1fr;
  gap: 1rem;
  padding: 0.55rem 0.7rem;
  border-radius: 8px;
  font-size: 0.92rem;
  color: #c6ccd8;
  transition: background-color 0.2s;
}
.list li.on {
  background: #222c48;
}
.list b {
  color: var(--paper);
}
@media (max-width: 920px) {
  .hubwrap {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 560px) {
  .list li {
    grid-template-columns: 1fr;
    gap: 0.1rem;
  }
}
</style>
