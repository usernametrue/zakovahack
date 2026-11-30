<script setup lang="ts">
import { computed } from 'vue'
import { t, type Lang, type Route } from '@huquqim/engine'

const props = defineProps<{ route: Route; current: number; lang: Lang }>()
const n = computed(() => props.route.stations.length)
const pct = computed(() => (n.value > 1 ? (Math.max(props.current, 0) / (n.value - 1)) * 100 : 0))
</script>

<template>
  <div class="sbar" :style="{ '--c': route.color }">
    <div class="rail" aria-hidden="true">
      <div class="fill" :style="{ width: `${pct}%` }"></div>
    </div>
    <ol class="stops">
      <li
        v-for="(s, i) in route.stations"
        :key="s.id"
        :class="{ past: i < current, now: i === current }"
        :aria-current="i === current ? 'step' : undefined"
      >
        <span class="dot"></span>
        <span class="lbl">{{ t(s.title, lang) }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.sbar {
  position: relative;
  padding: 0.4rem 0 0;
}
.rail {
  position: absolute;
  left: 9px;
  right: 9px;
  top: calc(0.4rem + 6px);
  height: 6px;
  border-radius: 3px;
  background: var(--rule);
}
.fill {
  height: 100%;
  border-radius: 3px;
  background: var(--c);
  transition: width 0.8s var(--ease);
}
.stops {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: space-between;
}
.stops li {
  display: grid;
  justify-items: center;
  gap: 0.45rem;
  min-width: 0;
}
.stops li:first-child {
  justify-items: start;
}
.stops li:last-child {
  justify-items: end;
}
.dot {
  position: relative;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--sheet);
  border: 3.5px solid var(--rule);
  transition: border-color 0.4s 0.3s, background-color 0.4s 0.3s;
}
.past .dot {
  border-color: var(--c);
  background: var(--c);
}
.now .dot {
  border-color: var(--c);
}
.now .dot::after {
  content: '';
  position: absolute;
  inset: -3.5px;
  border-radius: 50%;
  border: 2px solid var(--c);
  animation: ping 2s ease-out infinite;
}
@keyframes ping {
  from {
    inset: -3.5px;
    opacity: 0.8;
  }
  to {
    inset: -14px;
    opacity: 0;
  }
}
.lbl {
  font-size: 0.8rem;
  font-weight: 550;
  color: var(--ink-faint);
  white-space: nowrap;
}
.past .lbl {
  color: var(--ink-soft);
}
.now .lbl {
  color: var(--ink);
  font-weight: 700;
}
@media (max-width: 640px) {
  .lbl {
    display: none;
  }
  .now .lbl {
    display: block;
    position: absolute;
    top: 2rem;
  }
  .stops li {
    position: relative;
  }
  .sbar {
    padding-bottom: 1.6rem;
  }
}
</style>
