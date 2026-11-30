<script setup lang="ts">
import type { Lang } from '@huquqim/engine'
import { daysLeft, type Milestone } from '../../deadlines'
import { shortDate, fullDate } from '../../format'
defineProps<{ items: Milestone[]; lang: Lang }>()
const kindLabel: Record<string, { uz: string; ru: string }> = {
  done: { uz: 'Bajarildi', ru: 'Сделано' },
  due: { uz: 'Muddat', ru: 'Срок' },
  reminder: { uz: 'Eslatma', ru: 'Напоминание' },
  next: { uz: 'Keyingi bosqich', ru: 'Следующая ступень' },
  court: { uz: 'Sud muddati', ru: 'Судебный срок' },
}
// far-off terms (limitation periods) need the year
const when = (d: Date) => (d.getFullYear() === new Date().getFullYear() ? shortDate(d) : fullDate(d))
</script>

<template>
  <ol class="tl">
    <li v-for="(m, i) in items" :key="i" :class="[m.kind, { cond: m.conditional }]" :style="{ '--c': m.color, animationDelay: `${i * 0.08}s` }">
      <span class="dot" aria-hidden="true">
        <svg v-if="m.kind === 'done'" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5" /></svg>
      </span>
      <span class="when">
        <b>{{ when(m.date) }}</b>
        <small v-if="m.kind !== 'done'">{{ daysLeft(m.date, m.clock) > 0 ? `${daysLeft(m.date, m.clock)} ${lang === 'uz' ? 'kundan keyin' : 'дн.'}` : daysLeft(m.date, m.clock) === 0 ? (lang === 'uz' ? 'bugun' : 'сегодня') : lang === 'uz' ? 'oʻtdi' : 'прошёл' }}</small>
      </span>
      <span class="what">
        <small>{{ kindLabel[m.kind][lang] }}</small>
        {{ m.title[lang] }}
      </span>
    </li>
  </ol>
</template>

<style scoped>
.tl {
  list-style: none;
  margin: 0;
  padding: 0;
  position: relative;
}
.tl::before {
  content: '';
  position: absolute;
  left: 11px;
  top: 12px;
  bottom: 12px;
  width: 3px;
  background: var(--rule);
  border-radius: 2px;
}
.tl li {
  position: relative;
  display: grid;
  grid-template-columns: 26px 5.5rem 1fr;
  gap: 0.7rem;
  align-items: start;
  padding: 0.55rem 0;
  animation: rise 0.45s var(--ease) both;
}
@keyframes rise {
  from {
    opacity: 0;
    translate: 0 8px;
  }
}
.dot {
  position: relative;
  z-index: 1;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--sheet);
  border: 3px solid var(--rule);
}
.done .dot {
  background: var(--c);
  border-color: var(--c);
}
.done .dot svg {
  width: 13px;
  fill: none;
  stroke: #fff;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.due .dot {
  border-color: var(--c);
  box-shadow: 0 0 0 5px rgba(200, 71, 58, 0.15);
  animation: ping 2s ease-out infinite;
}
@keyframes ping {
  50% {
    box-shadow: 0 0 0 9px rgba(200, 71, 58, 0);
  }
}
.reminder .dot {
  border-style: dotted;
  border-color: var(--c);
}
.next .dot {
  border-style: dashed;
  border-color: var(--ink-faint);
}
.court .dot {
  border-radius: 4px;
  border-color: var(--ink);
  background: var(--ink);
}
.court.cond .dot {
  background: var(--sheet);
  border-style: dashed;
}
.court.cond .what {
  color: var(--ink-soft);
}
.when {
  display: grid;
  line-height: 1.2;
}
.when b {
  font-variant-numeric: tabular-nums;
}
.when small {
  font-size: 0.75rem;
  color: var(--ink-faint);
}
.due .when small {
  color: var(--c);
  font-weight: 700;
}
.what {
  display: grid;
  line-height: 1.35;
  font-size: 0.93rem;
}
.what small {
  font-size: 0.72rem;
  color: var(--ink-faint);
}
.due .what {
  font-weight: 650;
}
.next .what {
  color: var(--ink-soft);
}
</style>
