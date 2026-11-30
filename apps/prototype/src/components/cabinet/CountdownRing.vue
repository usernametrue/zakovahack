<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ left: number; total: number; color: string; label: string }>()
const C = 2 * Math.PI * 44
const frac = computed(() => Math.min(1, Math.max(0, props.total ? props.left / props.total : 0)))
</script>

<template>
  <div class="ring" :style="{ '--c': color }">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" class="bg" />
      <circle cx="50" cy="50" r="44" class="fg" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - frac)" />
      <g v-for="i in total" :key="i">
        <line x1="50" y1="2.5" x2="50" y2="7" class="tick" :transform="`rotate(${(i / total) * 360} 50 50)`" />
      </g>
    </svg>
    <div class="num">
      <b>{{ Math.max(left, 0) }}</b>
      <span>{{ label }}</span>
    </div>
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  width: 132px;
  height: 132px;
  flex: none;
}
svg {
  width: 100%;
  height: 100%;
  rotate: -90deg;
}
.bg {
  fill: none;
  stroke: var(--rule);
  stroke-width: 7;
}
.fg {
  fill: none;
  stroke: var(--c);
  stroke-width: 7;
  stroke-linecap: round;
  animation: fill 1.4s var(--ease) both;
  transition: stroke-dashoffset 0.8s var(--ease);
}
@keyframes fill {
  from {
    stroke-dashoffset: 276.46;
  }
}
.tick {
  stroke: var(--paper);
  stroke-width: 1.4;
}
.num {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
  line-height: 1;
}
.num b {
  font-size: 2.4rem;
  letter-spacing: -0.04em;
}
.num span {
  font-size: 0.72rem;
  color: var(--ink-soft);
  margin-top: 0.25rem;
}
</style>
