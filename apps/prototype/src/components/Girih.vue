<script setup lang="ts">
// Animated girih: star-and-cross strapwork, the eight-pointed pattern of Bukhara and Samarkand tilework.
// Smoothness: the pattern is rasterised once into images, the browser then only moves and fades
// finished layers on the GPU (transform and opacity), nothing is repainted while it moves.
// Seamless loop: the field shifts by PERIOD cells, the lit-star pattern repeats with exactly that period.
// Dynamics: the field opens from the centre, coloured stars light up in a travelling wave
// and a soft light passes over the pattern.
import { computed } from 'vue'

const props = withDefaults(defineProps<{ cols?: number; rows?: number; cell?: number; accent?: string; speed?: number }>(), {
  cols: 10,
  rows: 12,
  cell: 88,
  accent: '#c8473a',
  // seconds per one cell of drift
  speed: 7,
})

// lit stars follow (i + 2j) % 5 and the wave follows (i + j) % 5, both repeat after a 5-cell diagonal shift
const PERIOD = 5
const GROUPS = 5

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

const W = computed(() => (props.cols + PERIOD + 1) * props.cell)
const H = computed(() => (props.rows + PERIOD + 1) * props.cell)

const url = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W.value}" height="${H.value}" viewBox="0 0 ${W.value} ${H.value}">${body}</svg>`)}")`

const layers = computed(() => {
  const s = props.cell
  const base: string[] = []
  const lit: { x: number; y: number; g: number }[] = []
  for (let j = 0; j <= props.rows + PERIOD + 1; j++) {
    for (let i = 0; i <= props.cols + PERIOD + 1; i++) {
      const x = i * s
      const y = j * s
      const outer = star(x, y, s / 2)
      base.push(
        `<path d="${outer}" fill="none" stroke="#3d4a6b" stroke-width="9" stroke-linejoin="round"/>`,
        `<path d="${outer}" fill="none" stroke="#17203a" stroke-width="4.5" stroke-linejoin="round"/>`,
        `<path d="${star(x, y, s * 0.2, Math.PI / 8)}" fill="rgba(242,243,238,0.04)" stroke="#56638a" stroke-width="1.5"/>`,
      )
      if ((i + 2 * j) % 5 === 0) lit.push({ x, y, g: (i + j) % GROUPS })
    }
  }
  // one small sprite per coloured star: the GPU fades tiny layers instead of blending whole-field images
  const R = s * 0.2 + 1
  const sprite = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${2 * R}" height="${2 * R}" viewBox="0 0 ${2 * R} ${2 * R}"><path d="${star(R, R, s * 0.2, Math.PI / 8)}" fill="${props.accent}" stroke="${props.accent}" stroke-width="1.5"/></svg>`,
  )}")`
  return { base: url(base.join('')), lit, sprite, R }
})
</script>

<template>
  <div class="girih" aria-hidden="true" :style="{ '--cell': `${cell}px`, '--shift': `${-cell * PERIOD}px`, '--dur': `${speed * PERIOD}s`, '--w': `${W}px`, '--h': `${H}px` }">
    <div class="stage">
      <div class="drift">
        <div class="tile" :style="{ backgroundImage: layers.base }"></div>
        <span
          v-for="(st, k) in layers.lit"
          :key="k"
          class="lit"
          :style="{ left: `${st.x - layers.R}px`, top: `${st.y - layers.R}px`, width: `${2 * layers.R}px`, height: `${2 * layers.R}px`, backgroundImage: layers.sprite, animationDelay: `${0.8 + st.g * 0.9}s` }"
        ></span>
      </div>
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
.stage {
  position: absolute;
  inset: 0;
  animation: open 1.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes open {
  from {
    clip-path: circle(0% at 50% 50%);
    opacity: 0.2;
  }
  to {
    clip-path: circle(75% at 50% 50%);
    opacity: 1;
  }
}
.drift {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--w);
  height: var(--h);
  will-change: transform;
  backface-visibility: hidden;
  animation: drift var(--dur) linear infinite;
}
@keyframes drift {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(var(--shift), var(--shift), 0);
  }
}
.tile {
  position: absolute;
  inset: 0;
  background-repeat: no-repeat;
  background-size: var(--w) var(--h);
}
.lit {
  position: absolute;
  background-size: 100% 100%;
  opacity: 0.15;
  will-change: opacity;
  animation: wave 4.5s ease-in-out infinite;
}
@keyframes wave {
  0%,
  100% {
    opacity: 0.15;
  }
  40% {
    opacity: 1;
  }
}
.light {
  position: absolute;
  inset: -50%;
  background: radial-gradient(circle at center, rgba(242, 243, 238, 0.14), rgba(242, 243, 238, 0) 22%);
  will-change: transform;
  animation: sweep 11s ease-in-out infinite alternate;
  pointer-events: none;
}
@keyframes sweep {
  from {
    transform: translate3d(-24%, 18%, 0);
  }
  to {
    transform: translate3d(24%, -18%, 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .stage,
  .drift,
  .light,
  .lit {
    animation: none;
  }
  .lit {
    opacity: 0.8;
  }
}
</style>
