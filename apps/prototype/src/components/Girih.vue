<script setup lang="ts">
// Animated girih: star-and-cross strapwork, the eight-pointed pattern of Bukhara and Samarkand tilework.
// Stars draw themselves from the centre outwards, then the whole lattice drifts by one cell in a loop
// (the pattern is periodic, so the loop is seamless).
import { computed } from 'vue'

const props = withDefaults(defineProps<{ cols?: number; rows?: number; cell?: number; accent?: string }>(), {
  cols: 9,
  rows: 12,
  cell: 96,
  accent: 'var(--alimony)',
})

function star(cx: number, cy: number, R: number, rot = 0) {
  const r = R * 0.7654
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = rot + (i * Math.PI) / 8 - Math.PI / 2
    const rad = i % 2 === 0 ? R : r
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

const stars = computed(() => {
  const s = props.cell
  const out: { d: string; inner: string; delay: number; lit: boolean }[] = []
  const mx = (props.cols * s) / 2
  const my = (props.rows * s) / 2
  for (let j = -1; j <= props.rows + 1; j++) {
    for (let i = -1; i <= props.cols + 1; i++) {
      const x = i * s
      const y = j * s
      const dist = Math.hypot(x - mx, y - my) / s
      out.push({
        d: star(x, y, s / 2),
        inner: star(x, y, s * 0.2, Math.PI / 8),
        delay: dist * 0.09,
        lit: (i * 7 + j * 3) % 11 === 0,
      })
    }
  }
  return out
})
const w = computed(() => props.cols * props.cell)
const h = computed(() => props.rows * props.cell)
</script>

<template>
  <svg class="girih" :viewBox="`0 0 ${w} ${h}`" preserveAspectRatio="xMidYMid slice" aria-hidden="true" :style="{ '--cell': `${cell}px`, '--accent': accent }">
    <g class="drift">
      <g v-for="(st, k) in stars" :key="k" class="st" :style="{ animationDelay: `${st.delay}s` }">
        <path :d="st.d" class="band" pathLength="1" :style="{ animationDelay: `${st.delay}s` }" />
        <path :d="st.d" class="gap" pathLength="1" :style="{ animationDelay: `${st.delay}s` }" />
        <path :d="st.inner" class="inner" :class="{ lit: st.lit }" :style="{ animationDelay: `${st.delay + 0.6}s` }" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.girih {
  display: block;
  width: 100%;
  height: 100%;
}
.drift {
  animation: drift 48s linear 2.5s infinite;
}
@keyframes drift {
  to {
    translate: calc(var(--cell) * -1) calc(var(--cell) * -1);
  }
}
.band,
.gap {
  fill: none;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.band {
  stroke: #3d4a6b;
  stroke-width: 9;
}
.gap {
  stroke: var(--ink);
  stroke-width: 4.5;
}
.inner {
  fill: rgba(242, 243, 238, 0.05);
  stroke: #56638a;
  stroke-width: 1.5;
  opacity: 0;
  animation: fade 0.8s ease forwards;
}
.inner.lit {
  fill: var(--accent);
  stroke: var(--accent);
  animation: fade 0.8s ease forwards, glow 3.2s ease-in-out 3s infinite alternate;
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
@keyframes glow {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.25;
  }
}
@media (prefers-reduced-motion: reduce) {
  .drift {
    animation: none;
  }
  .band,
  .gap {
    stroke-dashoffset: 0;
  }
  .inner {
    opacity: 1;
  }
}
</style>
