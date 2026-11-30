<script setup lang="ts">
import { computed } from 'vue'
import { t, type Lang } from '@huquqim/engine'
import { routes } from '../routes'

const props = defineProps<{ lang: Lang; focus: string | null }>()

type Stop = { x: number; y: number; lx: number; ly: number; anchor?: 'start' | 'end' | 'middle'; interchange?: boolean }

const lines = [
  {
    id: 'alimony',
    d: 'M40 120 H220 Q300 120 300 200 V330 Q300 410 380 410 H610',
    stops: [
      { x: 70, y: 120, lx: 70, ly: 96, anchor: 'middle' },
      { x: 200, y: 120, lx: 200, ly: 96, anchor: 'middle' },
      { x: 300, y: 228, lx: 318, ly: 233 },
      { x: 300, y: 300, lx: 318, ly: 326, interchange: true },
      { x: 450, y: 410, lx: 450, ly: 442, anchor: 'middle' },
      { x: 580, y: 410, lx: 580, ly: 442, anchor: 'middle' },
    ] as Stop[],
  },
  {
    id: 'salary',
    d: 'M40 300 H420 Q470 300 470 250 V230 Q470 190 510 190 H610',
    stops: [
      { x: 80, y: 300, lx: 80, ly: 332, anchor: 'middle' },
      { x: 190, y: 300, lx: 190, ly: 332, anchor: 'middle' },
      { x: 300, y: 300, lx: 282, ly: 285, anchor: 'end', interchange: true },
      { x: 470, y: 240, lx: 488, ly: 245 },
      { x: 580, y: 190, lx: 580, ly: 166, anchor: 'middle' },
    ] as Stop[],
  },
]

const view = computed(() =>
  lines.map((l) => {
    const r = routes[l.id]
    return {
      ...l,
      color: r.color,
      stops: l.stops.map((s, i) => ({ ...s, label: r.stations[i] ? t(r.stations[i].title, props.lang) : '' })),
      dim: props.focus !== null && props.focus !== l.id,
      hot: props.focus === l.id,
    }
  }),
)
</script>

<template>
  <svg class="map" viewBox="0 0 650 470" role="img" :aria-label="lang === 'uz' ? 'Aliment va ish haqi yoʻnalishlari sxemasi' : 'Схема направлений алименты и зарплата'">
    <g v-for="(l, li) in view" :key="l.id" class="line" :class="{ dim: l.dim, hot: l.hot }">
      <path :d="l.d" class="casing" />
      <path :d="l.d" class="track" :stroke="l.color" pathLength="1" :style="{ animationDelay: `${0.2 + li * 0.55}s` }" />
      <g v-for="(s, i) in l.stops" :key="i" class="stop" :style="{ animationDelay: `${0.5 + li * 0.55 + i * 0.16}s` }">
        <circle v-if="!s.interchange" :cx="s.x" :cy="s.y" r="7.5" class="st" :stroke="l.color" />
        <text :x="s.lx" :y="s.ly" :text-anchor="s.anchor ?? 'start'" class="lbl">{{ s.label }}</text>
      </g>
    </g>
    <g class="interchange">
      <rect x="288" y="288" width="24" height="24" rx="12" class="ix" />
    </g>
    <g class="you">
      <circle cx="70" cy="120" r="7.5" class="you-dot" />
      <circle cx="70" cy="120" r="7.5" class="you-ring" />
    </g>
    <circle r="5" class="train">
      <animateMotion dur="9s" begin="2.6s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" path="M40 120 H220 Q300 120 300 200 V330 Q300 410 380 410 H610" />
    </circle>
  </svg>
</template>

<style scoped>
.map {
  width: 100%;
  height: auto;
  overflow: visible;
}
.casing {
  fill: none;
  stroke: var(--paper);
  stroke-width: 18;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.track {
  fill: none;
  stroke-width: 9;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.5s var(--ease) forwards;
  transition: stroke-width 0.35s var(--ease);
}
.line {
  transition: opacity 0.35s var(--ease);
}
.line.dim {
  opacity: 0.22;
}
.line.hot .track {
  stroke-width: 12;
}
.stop {
  opacity: 0;
  animation: appear 0.4s var(--ease) forwards;
}
.st {
  fill: var(--sheet);
  stroke-width: 3.5;
}
.lbl {
  font: 600 14px var(--sans);
  fill: var(--ink);
  paint-order: stroke;
  stroke: var(--paper);
  stroke-width: 5px;
  stroke-linejoin: round;
}
.ix {
  fill: var(--sheet);
  stroke: var(--ink);
  stroke-width: 3.5;
  opacity: 0;
  animation: appear 0.4s 1.6s forwards;
}
.you-dot {
  fill: var(--ink);
}
.you-ring {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
  transform-box: fill-box;
  animation: ping 2.4s 2s ease-out infinite;
  opacity: 0;
}
.train {
  fill: var(--ink);
  opacity: 0;
  animation: appear 0.3s 2.6s forwards;
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes appear {
  to {
    opacity: 1;
  }
}
@keyframes ping {
  0% {
    opacity: 0.7;
    r: 7.5px;
  }
  100% {
    opacity: 0;
    r: 22px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .train {
    display: none;
  }
  .track {
    stroke-dashoffset: 0;
  }
}
</style>
