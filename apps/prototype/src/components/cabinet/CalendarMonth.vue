<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Lang } from '@huquqim/engine'
import { sameDay, type Milestone } from '../../deadlines'

const props = withDefaults(defineProps<{ items: Milestone[]; lang: Lang; compact?: boolean; start?: Date; initial?: Date }>(), { compact: false })
const emit = defineEmits<{ pick: [Date] }>()

const months: Record<Lang, string[]> = {
  uz: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
}
const wd: Record<Lang, string[]> = { uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] }

const today = new Date()
const cursor = ref(new Date((props.start ?? today).getFullYear(), (props.start ?? today).getMonth(), 1))
const selected = ref<Date>(props.initial ?? today)
watch(
  () => props.start,
  (s) => {
    if (s) cursor.value = new Date(s.getFullYear(), s.getMonth(), 1)
  },
)

const cells = computed(() => {
  const first = cursor.value
  const offset = (first.getDay() + 6) % 7
  const out: { date: Date; inMonth: boolean }[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(first.getFullYear(), first.getMonth(), 1 - offset + i)
    out.push({ date: d, inMonth: d.getMonth() === first.getMonth() })
  }
  return out
})
const at = (d: Date) => props.items.filter((m) => sameDay(m.date, d))
function shift(n: number) {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + n, 1)
}
function pick(d: Date) {
  selected.value = d
  emit('pick', d)
}
</script>

<template>
  <div class="cal" :class="{ compact }">
    <div class="head">
      <button class="nav" :aria-label="lang === 'uz' ? 'Oldingi oy' : 'Предыдущий месяц'" @click="shift(-1)">
        <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <span class="title">{{ months[lang][cursor.getMonth()] }} {{ cursor.getFullYear() }}</span>
      <button class="nav" :aria-label="lang === 'uz' ? 'Keyingi oy' : 'Следующий месяц'" @click="shift(1)">
        <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
      </button>
    </div>
    <div class="grid" role="grid">
      <span v-for="w in wd[lang]" :key="w" class="wd">{{ w }}</span>
      <button
        v-for="c in cells"
        :key="c.date.toISOString()"
        class="day"
        :class="{ out: !c.inMonth, today: sameDay(c.date, today), sel: sameDay(c.date, selected), has: at(c.date).length }"
        @click="pick(c.date)"
      >
        <span class="n">{{ c.date.getDate() }}</span>
        <span class="marks">
          <span v-for="(m, i) in at(c.date).slice(0, 3)" :key="i" class="mk" :class="[m.kind, { cond: m.conditional }]" :style="{ '--c': m.color }"></span>
        </span>
        <span v-if="!compact && at(c.date).length" class="lbl" :class="[at(c.date)[0].kind, { cond: at(c.date)[0].conditional }]" :style="{ '--c': at(c.date)[0].color }">{{ at(c.date)[0].title[lang] }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.6rem;
}
.title {
  font-weight: 700;
}
.nav {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--rule);
  background: var(--sheet);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.nav svg {
  width: 16px;
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}
.wd {
  font-size: 0.72rem;
  color: var(--ink-faint);
  text-align: center;
  padding-bottom: 0.2rem;
}
.day {
  position: relative;
  min-height: 92px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: var(--sheet);
  padding: 0.35rem 0.4rem;
  text-align: left;
  display: grid;
  align-content: start;
  gap: 0.2rem;
  cursor: pointer;
  font: inherit;
  transition: border-color 0.2s, background-color 0.2s;
  overflow: hidden;
}
.compact .day {
  min-height: 0;
  aspect-ratio: 1;
  place-content: center;
  justify-items: center;
  padding: 0;
  border-color: transparent;
  background: none;
}
.day:hover {
  border-color: var(--ink-faint);
}
.out {
  opacity: 0.4;
}
.n {
  font-size: 0.85rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.today .n {
  background: var(--ink);
  color: var(--paper);
  border-radius: 999px;
  padding: 0 0.4rem;
  justify-self: start;
}
.compact .today .n {
  justify-self: center;
}
.sel {
  border-color: var(--ink) !important;
}
.marks {
  display: flex;
  gap: 3px;
}
.mk {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c);
}
.mk.done {
  background: var(--ink-faint);
}
.mk.reminder {
  background: none;
  border: 1.5px solid var(--c);
}
.mk.next {
  background: none;
  border: 1.5px dashed var(--c);
}
.mk.court {
  border-radius: 1.5px;
  background: var(--ink);
}
.mk.court.cond {
  background: none;
  border: 1.5px dashed var(--ink);
}
.lbl {
  font-size: 0.7rem;
  line-height: 1.25;
  padding: 0.15rem 0.3rem;
  border-radius: 4px;
  background: rgba(23, 32, 58, 0.06);
  color: var(--ink-soft);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.lbl.due {
  background: var(--c);
  color: #fff;
}
.lbl.next {
  border: 1px dashed var(--c);
  background: none;
  color: var(--ink);
}
.lbl.court {
  background: var(--ink);
  color: #fff;
}
.lbl.court.cond {
  background: none;
  border: 1px dashed var(--ink);
  color: var(--ink);
}
.has.day:not(.out) {
  border-color: var(--rule);
}
@media (max-width: 640px) {
  .day {
    min-height: 52px;
  }
  .lbl {
    display: none;
  }
}
</style>
