<script setup lang="ts">
import { t, type Lang, type Route } from '@huquqim/engine'
import { ui } from '../i18n'
defineProps<{ route: Route; ids: string[]; lang: Lang }>()
</script>

<template>
  <div class="basis">
    <span class="h">{{ ui('basis', lang) }}</span>
    <a v-for="id in ids" :key="id" :href="route.legalBasis[id].lexUrl" target="_blank" rel="noopener" class="ref">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h6l3 3v9H4z M10 2v3h3" /></svg>
      {{ t(route.legalBasis[id].act, lang) }}, {{ route.legalBasis[id].article }}{{ lang === 'uz' ? '-modda' : ' ст.' }}
    </a>
  </div>
</template>

<style scoped>
.basis {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 0.5rem;
  align-items: center;
  padding-top: 0.9rem;
  border-top: 1px dashed var(--rule);
}
.h {
  font-size: 0.78rem;
  color: var(--ink-faint);
  margin-right: 0.2rem;
}
.ref {
  max-width: 100%;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.8rem;
  color: var(--seal);
  text-decoration: none;
  border: 1px solid rgba(59, 61, 191, 0.25);
  border-radius: 6px;
  padding: 0.15rem 0.5rem;
  background: rgba(59, 61, 191, 0.04);
}
.ref:hover {
  border-color: var(--seal);
}
.ref svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linejoin: round;
}
</style>
