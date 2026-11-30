<script setup lang="ts">
// Sample stamp. It says "namuna/образец" on purpose so it can never pass for an official seal.
import { computed } from 'vue'
import type { Lang } from '@huquqim/engine'
const props = defineProps<{ lang: Lang; play: boolean }>()
const ring = computed(() => (props.lang === 'uz' ? 'HUQUQIM.UZ ✦ NAMUNA ✦ HUQUQIM.UZ ✦ NAMUNA ✦' : 'HUQUQIM.UZ ✦ ОБРАЗЕЦ ✦ HUQUQIM.UZ ✦ ОБРАЗЕЦ ✦'))
</script>

<template>
  <svg class="seal" :class="{ play: props.play }" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <path id="seal-ring" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
    </defs>
    <circle class="r1" cx="60" cy="60" r="54" />
    <circle class="r2" cx="60" cy="60" r="34" />
    <text class="ring"><textPath href="#seal-ring" startOffset="0">{{ ring }}</textPath></text>
    <path class="mark" d="M38 72 h14 a8 8 0 0 0 8 -8 v-8 a8 8 0 0 1 8 -8 h14" />
    <circle class="dot" cx="60" cy="60" r="4" />
  </svg>
</template>

<style scoped>
.seal {
  width: 112px;
  height: 112px;
  color: var(--seal);
  rotate: -9deg;
  mix-blend-mode: multiply;
  opacity: 0;
}
.seal circle,
.seal path {
  fill: none;
  stroke: currentColor;
}
.r1 {
  stroke-width: 2.4;
  stroke-dasharray: 340;
  stroke-dashoffset: 340;
}
.r2 {
  stroke-width: 1;
  stroke-dasharray: 214;
  stroke-dashoffset: 214;
}
.mark {
  stroke-width: 3.2;
  stroke-linecap: round;
  stroke-dasharray: 80;
  stroke-dashoffset: 80;
}
.dot {
  fill: currentColor !important;
  stroke: none !important;
  opacity: 0;
}
.ring {
  font: 600 8.4px var(--sans);
  letter-spacing: 0.06em;
  fill: currentColor;
  opacity: 0;
}
.play {
  animation: land 0.5s var(--ease) forwards;
}
.play .r1 {
  animation: draw 0.7s 0.15s var(--ease) forwards;
}
.play .r2 {
  animation: draw 0.6s 0.3s var(--ease) forwards;
}
.play .mark {
  animation: draw 0.6s 0.45s var(--ease) forwards;
}
.play .ring,
.play .dot {
  animation: ink 0.6s 0.55s forwards;
}
@keyframes land {
  from {
    opacity: 0;
    rotate: -24deg;
    translate: 0 -10px;
  }
  to {
    opacity: 0.88;
    rotate: -9deg;
    translate: 0 0;
  }
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes ink {
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .seal.play {
    opacity: 0.88;
  }
}
</style>
