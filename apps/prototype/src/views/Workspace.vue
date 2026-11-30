<script setup lang="ts">
import { computed } from 'vue'
import { stationIndex, t } from '@huquqim/engine'
import { state, route, goHome, goTo, goCabinet } from '../store'
import { ui } from '../i18n'
import Logo from '../components/Logo.vue'
import LangSwitch from '../components/LangSwitch.vue'
import StationBar from '../components/StationBar.vue'
import NodeCard from '../components/NodeCard.vue'
import CasePanel from '../components/CasePanel.vue'
import TelegramChat from '../components/TelegramChat.vue'
import Guilloche from '../components/Guilloche.vue'

const r = computed(() => route())
const c = computed(() => state.case!)
const idx = computed(() => stationIndex(r.value, c.value))
const lawyer = () => {
  const n = r.value.nodes.find((x) => x.kind === 'specialist' && x.specialistKind === 'lawyer')
  if (n) goTo(n.id)
}
</script>

<template>
  <div class="ws" :style="{ '--c': r.color }">
    <Guilloche class="bg no-print" :size="900" />
    <header class="top no-print">
      <div class="wrap bar">
        <a href="#/" @click.prevent="goHome()" :aria-label="ui('home', state.lang)"><Logo /></a>
        <span class="route-name">
          <span class="sw"></span>{{ t(r.title, state.lang) }}
          <span class="tag">{{ t(r.tagline, state.lang) }}</span>
        </span>
        <div class="tools">
          <div class="channel" role="group" :aria-label="state.lang === 'uz' ? 'Kanal' : 'Канал'">
            <button :aria-pressed="state.channel === 'web'" @click="state.channel = 'web'">{{ ui('web', state.lang) }}</button>
            <button :aria-pressed="state.channel === 'tg'" @click="state.channel = 'tg'">{{ ui('telegram', state.lang) }}</button>
          </div>
          <LangSwitch />
          <button v-if="state.user" class="btn small" @click="goCabinet()">{{ ui('cabinet', state.lang) }}</button>
        </div>
      </div>
      <div class="wrap">
        <StationBar :route="r" :current="idx" :lang="state.lang" />
      </div>
    </header>
    <main class="wrap grid">
      <NodeCard v-if="state.channel === 'web'" :route="r" :c="c" :lang="state.lang" @lawyer="lawyer" />
      <TelegramChat v-else :route="r" :c="c" :lang="state.lang" />
      <CasePanel class="no-print" :route="r" :c="c" :lang="state.lang" />
    </main>
  </div>
</template>

<style scoped>
.ws {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  padding-bottom: 4rem;
}
.bg {
  position: absolute;
  left: -420px;
  bottom: -460px;
  opacity: 0.6;
  pointer-events: none;
}
.top {
  position: relative;
  padding-bottom: 1.6rem;
}
.bar {
  display: flex;
  align-items: center;
  gap: 1.4rem;
  padding: 1rem 0 1.4rem;
}
.bar a {
  text-decoration: none;
}
.route-name {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  min-width: 0;
}
.route-name .tag {
  font-weight: 400;
  color: var(--ink-soft);
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sw {
  flex: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--c);
}
.tools {
  margin-left: auto;
  display: flex;
  gap: 0.6rem;
  align-items: center;
}
.channel {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--rule);
  border-radius: 999px;
  background: var(--sheet);
}
.channel button {
  border: 0;
  background: none;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 650;
  color: var(--ink-soft);
  cursor: pointer;
}
.channel button[aria-pressed='true'] {
  background: var(--c);
  color: #fff;
}
.grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 1.5rem;
  align-items: start;
}
@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .route-name .tag {
    display: none;
  }
}
@media (max-width: 560px) {
  .bar {
    flex-wrap: wrap;
    gap: 0.8rem;
  }
  .route-name {
    order: 3;
    width: 100%;
  }
}
</style>
