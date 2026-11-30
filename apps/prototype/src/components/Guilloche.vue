<script setup lang="ts">
// Banknote-style rosette drawn from hypotrochoid curves
const props = withDefaults(defineProps<{ size?: number; spin?: boolean }>(), { size: 600, spin: true })

function curve(R: number, r: number, d: number, turns: number, steps = 1400) {
  const pts: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t)
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t)
    pts.push(`${(x + 300).toFixed(1)},${(y + 300).toFixed(1)}`)
  }
  return 'M' + pts.join('L')
}

const paths = [curve(240, 56, 132, 14), curve(200, 33, 96, 33), curve(150, 22, 120, 11)]
</script>

<template>
  <svg :width="props.size" :height="props.size" viewBox="0 0 600 600" aria-hidden="true" class="guilloche" :class="{ spin: props.spin }">
    <path v-for="(d, i) in paths" :key="i" :d="d" fill="none" stroke="currentColor" :stroke-width="i === 0 ? 0.55 : 0.4" />
    <circle cx="300" cy="300" r="292" fill="none" stroke="currentColor" stroke-width="0.6" />
    <circle cx="300" cy="300" r="286" fill="none" stroke="currentColor" stroke-width="0.3" stroke-dasharray="1 4" />
  </svg>
</template>

<style scoped>
.guilloche {
  color: var(--guilloche);
  display: block;
}
.spin {
  animation: spin 240s linear infinite;
}
@keyframes spin {
  to {
    rotate: 360deg;
  }
}
</style>
