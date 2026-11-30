<script setup lang="ts">
import { state, goHome } from '../store'
import { ui } from '../i18n'
import Logo from './Logo.vue'
import LangSwitch from './LangSwitch.vue'

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
</script>

<template>
  <header class="top">
    <div class="wrap bar">
      <a href="#/" class="home" @click.prevent="goHome()"><Logo /></a>
      <nav aria-label="Asosiy">
        <a href="#diff" @click.prevent="jump('diff')">{{ state.lang === 'uz' ? 'Farqi' : 'Отличия' }}</a>
        <a href="#how" @click.prevent="jump('how')">{{ ui('navHow', state.lang) }}</a>
        <a href="#hub" @click.prevent="jump('hub')">{{ state.lang === 'uz' ? 'Integratsiya' : 'Интеграция' }}</a>
        <a href="#lines" @click.prevent="jump('lines')">{{ ui('navLines', state.lang) }}</a>
        <a href="#people" @click.prevent="jump('people')">{{ ui('navPeople', state.lang) }}</a>
      </nav>
      <LangSwitch />
    </div>
  </header>
</template>

<style scoped>
.top {
  position: relative;
  z-index: 5;
}
.bar {
  display: flex;
  align-items: center;
  gap: 2rem;
  padding: 1.1rem 0;
}
.home {
  text-decoration: none;
}
nav {
  display: flex;
  gap: 1.6rem;
  margin-left: auto;
}
nav a {
  text-decoration: none;
  font-weight: 550;
  font-size: 0.95rem;
  color: var(--ink-soft);
}
nav a:hover {
  color: var(--ink);
}
@media (max-width: 760px) {
  nav {
    display: none;
  }
  .bar > :last-child {
    margin-left: auto;
  }
}
</style>
