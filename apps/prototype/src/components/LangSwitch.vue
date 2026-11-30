<script setup lang="ts">
import { state } from '../store'
</script>

<template>
  <div class="lang" role="group" aria-label="Til / Язык">
    <button :aria-pressed="state.lang === 'uz'" @click="state.lang = 'uz'">UZ</button>
    <button :aria-pressed="state.lang === 'ru'" @click="state.lang = 'ru'">RU</button>
  </div>
</template>

<style scoped>
.lang {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--rule);
  border-radius: 999px;
  background: var(--sheet);
}
button {
  border: 0;
  background: none;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 650;
  color: var(--ink-soft);
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}
button[aria-pressed='true'] {
  background: var(--ink);
  color: var(--paper);
}
</style>
