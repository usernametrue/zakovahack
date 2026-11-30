<script setup lang="ts">
// The open case inside the cabinet: the person stays in their account, every step updates the cases list, calendar and documents
import { computed } from 'vue'
import { stationIndex, t } from '@huquqim/engine'
import { state, route, goTo, goCabinet } from '../../store'
import { ui } from '../../i18n'
import { shortDate } from '../../format'
import StationBar from '../StationBar.vue'
import NodeCard from '../NodeCard.vue'
import CasePanel from '../CasePanel.vue'
import TelegramChat from '../TelegramChat.vue'

const r = computed(() => route())
const c = computed(() => state.case!)
const idx = computed(() => stationIndex(r.value, c.value))
const entry = computed(() => r.value.entries.find((e) => e.id === c.value.answers.entry))
const started = computed(() => c.value.events[0]?.at)
const applicant = computed(() => state.profile.fio?.[state.lang] ?? state.user?.name[state.lang])
const lawyer = () => {
  const n = r.value.nodes.find((x) => x.kind === 'specialist' && x.specialistKind === 'lawyer')
  if (n) goTo(n.id)
}
</script>

<template>
  <section class="cv" :style="{ '--c': r.color }">
    <div class="cv-top">
      <button class="back" @click="goCabinet('cases')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        {{ ui('cabBack', state.lang) }}
      </button>
      <div class="channel" role="group" :aria-label="state.lang === 'uz' ? 'Kanal' : 'Канал'">
        <button :aria-pressed="state.channel === 'web'" @click="state.channel = 'web'">{{ ui('web', state.lang) }}</button>
        <button :aria-pressed="state.channel === 'tg'" @click="state.channel = 'tg'">{{ ui('telegram', state.lang) }}</button>
      </div>
    </div>
    <header class="cv-head">
      <span class="chip"><span class="sw"></span>{{ t(r.title, state.lang) }}<small v-if="started">{{ ui('cabOpened', state.lang) }} {{ shortDate(new Date(started)) }}</small></span>
      <h2>{{ entry ? t(entry.title, state.lang) : t(r.title, state.lang) }}</h2>
      <p class="who">
        <span>{{ ui('cabApplicant', state.lang) }} <b>{{ applicant }}</b></span>
        <span class="muted">{{ ui('cabFromProfile', state.lang) }}</span>
      </p>
    </header>
    <StationBar :route="r" :current="idx" :lang="state.lang" />
    <div class="cv-grid">
      <NodeCard v-if="state.channel === 'web'" :route="r" :c="c" :lang="state.lang" @lawyer="lawyer" />
      <TelegramChat v-else :route="r" :c="c" :lang="state.lang" />
      <CasePanel :route="r" :c="c" :lang="state.lang" />
    </div>
  </section>
</template>

<style scoped>
.cv {
  display: grid;
  gap: 1.2rem;
}
.cv-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border: 0;
  background: none;
  padding: 0.3rem 0;
  font-weight: 650;
  color: var(--ink-soft);
  cursor: pointer;
}
.back svg {
  width: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.back:hover {
  color: var(--ink);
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
.cv-head {
  display: grid;
  gap: 0.4rem;
}
.cv-head h2 {
  margin: 0;
  font-size: 1.6rem;
  line-height: 1.2;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  justify-self: start;
  font-weight: 650;
  font-size: 0.85rem;
}
.chip small {
  font-weight: 400;
  color: var(--ink-soft);
}
.sw {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--c);
}
.who {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  margin: 0;
  font-size: 0.9rem;
}
.muted {
  color: var(--ink-soft);
}
.cv-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 1.4rem;
  align-items: start;
}
@media (max-width: 1180px) {
  .cv-grid {
    grid-template-columns: 1fr;
  }
}
</style>
