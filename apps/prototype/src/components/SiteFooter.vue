<script setup lang="ts">
import { state } from '../store'
import { ui } from '../i18n'
import Logo from './Logo.vue'
</script>

<template>
  <footer class="foot">
    <div class="wrap row">
      <Logo />
      <div class="txt">
        <p>{{ ui('disclaimer', state.lang) }}</p>
        <p>{{ ui('prototype', state.lang) }} {{ ui('lawAsOf', state.lang) }}, <a href="https://lex.uz" target="_blank" rel="noopener">lex.uz</a>.</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.foot {
  border-top: 1px solid var(--rule);
  padding: 2rem 0 2.6rem;
  font-size: 0.875rem;
  color: var(--ink-soft);
}
.row {
  display: flex;
  gap: 2rem;
  align-items: flex-start;
  flex-wrap: wrap;
}
.txt {
  display: grid;
  gap: 0.3rem;
  max-width: 60ch;
}
</style>
