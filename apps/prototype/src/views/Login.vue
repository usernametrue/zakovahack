<script setup lang="ts">
import { ref } from 'vue'
import { state, signIn, goHome } from '../store'
import { ui } from '../i18n'
import Girih from '../components/Girih.vue'
import Logo from '../components/Logo.vue'
import LangSwitch from '../components/LangSwitch.vue'

const busy = ref(false)
async function go() {
  if (busy.value) return
  busy.value = true
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) await new Promise((r) => setTimeout(r, 1100))
  signIn()
}
</script>

<template>
  <div class="login">
    <aside class="art">
      <Girih class="pattern" :cols="14" :rows="14" />
      <div class="art-copy">
        <p class="art-h">{{ ui('loginArtTitle', state.lang) }}</p>
        <ul>
          <li>{{ ui('loginArt1', state.lang) }}</li>
          <li>{{ ui('loginArt2', state.lang) }}</li>
          <li>{{ ui('loginArt3', state.lang) }}</li>
        </ul>
      </div>
    </aside>
    <main class="form">
      <div class="top">
        <a href="#/" @click.prevent="goHome()"><Logo /></a>
        <LangSwitch />
      </div>
      <div class="card">
        <h1>{{ ui('loginTitle', state.lang) }}</h1>
        <p class="lead">{{ ui('loginLead', state.lang) }}</p>
        <button class="oneid" :class="{ busy }" @click="go">
          <span class="mark" aria-hidden="true">ID</span>
          <span>{{ busy ? ui('loginBusy', state.lang) : ui('loginOneId', state.lang) }}</span>
        </button>
        <p class="note">{{ ui('loginNote', state.lang) }}</p>
      </div>
      <a href="#/" class="back" @click.prevent="goHome()">{{ ui('home', state.lang) }}</a>
    </main>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
}
.art {
  position: relative;
  overflow: hidden;
  background: var(--ink);
  color: var(--paper);
}
.pattern {
  position: absolute;
  inset: 0;
}
.art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 30% 80%, rgba(23, 32, 58, 0.96) 0 32%, rgba(23, 32, 58, 0) 70%);
  pointer-events: none;
}
.art-copy {
  position: absolute;
  left: clamp(1.5rem, 5vw, 4rem);
  bottom: clamp(1.5rem, 6vh, 4rem);
  right: 2rem;
  z-index: 1;
  max-width: 30rem;
}
.art-h {
  font-size: var(--step-3);
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.05;
}
.art-copy ul {
  margin: 1.2rem 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.5rem;
  color: #c6ccd8;
}
.art-copy li {
  padding-left: 1.4rem;
  position: relative;
}
.art-copy li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.5em;
  width: 8px;
  height: 8px;
  rotate: 45deg;
  background: var(--alimony);
}
.form {
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: 1.2rem clamp(1.25rem, 4vw, 3rem) 2rem;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.top a {
  text-decoration: none;
}
.card {
  align-self: center;
  width: min(26rem, 100%);
  justify-self: center;
  display: grid;
  gap: 1rem;
}
h1 {
  font-size: var(--step-3);
}
.lead {
  color: var(--ink-soft);
}
.oneid {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-height: 60px;
  padding: 0.6rem 1.2rem 0.6rem 0.6rem;
  border: 0;
  border-radius: 14px;
  background: var(--ink);
  color: var(--paper);
  font-weight: 700;
  font-size: 1.05rem;
  cursor: pointer;
  transition: background-color 0.2s;
}
.oneid:hover {
  background: #26314f;
}
.mark {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--paper);
  color: var(--ink);
  font-weight: 800;
  letter-spacing: -0.04em;
}
.busy .mark {
  animation: turn 1s linear infinite;
}
@keyframes turn {
  to {
    rotate: 360deg;
  }
}
.note {
  font-size: 0.82rem;
  color: var(--ink-faint);
}
.back {
  justify-self: center;
  font-size: 0.9rem;
  color: var(--ink-soft);
}
@media (max-width: 860px) {
  .login {
    grid-template-columns: 1fr;
    grid-template-rows: 300px auto;
  }
  .art-h {
    font-size: var(--step-2);
  }
  .art-copy ul {
    display: none;
  }
}
</style>
