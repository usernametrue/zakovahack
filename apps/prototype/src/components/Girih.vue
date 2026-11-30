<script setup lang="ts">
// Animated girih: star-and-cross strapwork, the eight-pointed pattern of Bukhara and Samarkand tilework.
// Smoothness: the drift moves an HTML layer with translate3d (compositor only, no SVG relayout),
// the SVG is drawn at its real pixel size so one loop equals exactly one cell and never jumps.
// Dynamics: stars draw in from the centre, then coloured stars light up in waves across the field
// and a soft light passes over the pattern.
import { computed } from 'vue'

const props = withDefaults(defineProps<{ cols?: number; rows?: number; cell?: number; accent?: string; speed?: number }>(), {
  cols: 10,
  rows: 12,
  cell: 88,
  accent: 'var(--alimony)',
  speed: 22,
})

function star(cx: number, cy: number, R: number, rot = 0) {
  const r = R * 0.7654
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = rot + (i * Math.PI) / 8 - Math.PI / 2
    const rad = i % 2 === 0 ? R : r
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}

// one extra row and column so the loop never shows an empty edge
const W = computed(() => (props.cols + 1) * props.cell)
const H = computed(() => (props.rows + 1) * props.cell)

const stars = computed(() => {
  const s = props.cell
  const out: { d: string; inner: string; draw: number; wave: number; lit: boolean }[] = []
  const mx = (props.cols * s) / 2
  const my = (props.rows * s) / 2
  for (let j = 0; j <= props.rows + 1; j++) {
    for (let i = 0; i <= props.cols + 1; i++) {
      const x = i * s
      const y = j * s
      out.push({
        d: star(x, y, s / 2),
        inner: star(x, y, s * 0.2, Math.PI / 8),
        draw: (Math.hypot(x - mx, y - my) / s) * 0.07,
        wave: (i + j) * 0.18,
        lit: (i + 2 * j) % 5 === 0,
      })
    }
  }
  return out
})
</script>

<template>
  <div class="girih" aria-hidden="true" :style="{ '--cell': `${cell}px`, '--accent': accent, '--speed': `${speed}s` }">
    <div class="drift">
      <svg :width="W + cell" :height="H + cell" :viewBox="`0 0 ${W + cell} ${H + cell}`">
        <g v-for="(st, k) in stars" :key="k">
          <path :d="st.d" class="band" pathLength="1" :style="{ animationDelay: `${st.draw}s` }" />
          <path :d="st.d" class="gap" :style="{ animationDelay: `${st.draw + 0.5}s` }" />
          <path :d="st.inner" class="inner" :class="{ lit: st.lit }" :style="{ animationDelay: `${st.draw + 0.6}s, ${2.4 + st.wave}s` }" />
        </g>
      </svg>
    </div>
    <div class="light"></div>
  </div>
</template>

<style scoped>
.girih {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  contain: strict;
}
.drift {
  position: absolute;
  top: 0;
  left: 0;
  will-change: transform;
  animation: drift var(--speed) linear 1.8s infinite;
}
.drift svg {
  display: block;
}
@keyframes drift {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(calc(var(--cell) * -1), calc(var(--cell) * -1), 0);
  }
}
.band {
  fill: none;
  stroke: #3d4a6b;
  stroke-width: 9;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.gap {
  fill: none;
  stroke: var(--ink);
  stroke-width: 4.5;
  stroke-linejoin: round;
  opacity: 0;
  animation: fade 0.6s ease forwards;
}
.inner {
  fill: rgba(242, 243, 238, 0.04);
  stroke: #56638a;
  stroke-width: 1.5;
  opacity: 0;
  animation: fade 0.7s ease forwards;
}
.inner.lit {
  fill: var(--accent);
  stroke: var(--accent);
  animation: fade 0.7s ease forwards, wave 4.8s ease-in-out infinite;
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes fade {
  to {
    opacity: 1;
  }
}
@keyframes wave {
  0%,
  100% {
    opacity: 0.18;
  }
  45% {
    opacity: 1;
  }
}
.light {
  position: absolute;
  inset: -50%;
  background: radial-gradient(circle at center, rgba(242, 243, 238, 0.13), rgba(242, 243, 238, 0) 22%);
  will-change: transform;
  animation: sweep 14s ease-in-out infinite alternate;
  pointer-events: none;
}
@keyframes sweep {
  from {
    transform: translate3d(-22%, 18%, 0);
  }
  to {
    transform: translate3d(22%, -18%, 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .drift,
  .light,
  .inner.lit {
    animation: none;
  }
  .band {
    stroke-dashoffset: 0;
    animation: none;
  }
  .gap,
  .inner {
    opacity: 1;
    animation: none;
  }
}
</style>
