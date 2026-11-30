<script setup lang="ts">
import { computed, ref } from 'vue'
import { t, type Lang } from '@huquqim/engine'
import { specialists } from '../specialists'
import { ui } from '../i18n'

const props = defineProps<{ kind: 'mediator' | 'lawyer'; lang: Lang; modelValue: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()

const region = ref<string>('')
const langF = ref<string>('')
const pool = computed(() => specialists.filter((s) => s.kind === props.kind))
const regions = computed(() => [...new Set(pool.value.flatMap((s) => s.regions))])
const list = computed(() => pool.value.filter((s) => (!region.value || s.regions.includes(region.value)) && (!langF.value || s.languages.includes(langF.value as never))))
const langName: Record<string, string> = { uz: 'Oʻzbek', ru: 'Русский', kaa: 'Qaraqalpaq' }
</script>

<template>
  <div class="picker">
    <div class="filters">
      <label>
        <span>{{ ui('region', lang) }}</span>
        <select v-model="region">
          <option value="">{{ ui('all', lang) }}</option>
          <option v-for="r in regions" :key="r" :value="r">{{ r }}</option>
        </select>
      </label>
      <label>
        <span>{{ ui('language', lang) }}</span>
        <select v-model="langF">
          <option value="">{{ ui('all', lang) }}</option>
          <option v-for="(n, k) in langName" :key="k" :value="k">{{ n }}</option>
        </select>
      </label>
    </div>
    <ul class="people">
      <li v-for="s in list" :key="s.id">
        <button class="person" :aria-pressed="modelValue === s.id" @click="emit('update:modelValue', s.id)">
          <span class="ph" aria-hidden="true">{{ t(s.title, lang).slice(0, 1) }}</span>
          <span class="info">
            <span class="sample">{{ ui('sample', lang) }}</span>
            <span class="name">{{ t(s.title, lang) }}</span>
            <span class="focus">{{ t(s.focus, lang) }}</span>
            <span class="meta">{{ s.regions.join(', ') }}, {{ s.languages.map((l) => langName[l]).join(', ') }}</span>
          </span>
          <span class="state">{{ modelValue === s.id ? ui('chosen', lang) : ui('choose', lang) }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  gap: 0.8rem;
}
.filters {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}
.filters label {
  display: grid;
  gap: 0.2rem;
  font-size: 0.78rem;
  color: var(--ink-faint);
}
select {
  font: inherit;
  font-size: 0.95rem;
  color: var(--ink);
  padding: 0.45rem 0.7rem;
  border: 1.5px solid var(--rule);
  border-radius: 10px;
  background: var(--paper);
  min-width: 10rem;
}
.people {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}
.person {
  width: 100%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.9rem;
  align-items: center;
  text-align: left;
  padding: 0.85rem 1rem;
  border: 1.5px solid var(--rule);
  border-radius: 12px;
  background: var(--paper);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}
.person:hover {
  border-color: var(--ink-faint);
}
.person[aria-pressed='true'] {
  border-color: var(--c, var(--ink));
  background: var(--sheet);
}
.ph {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--paper-deep);
  font-weight: 700;
  color: var(--ink-soft);
  border: 1.5px dashed var(--ink-faint);
}
.info {
  display: grid;
  gap: 0.05rem;
}
.sample {
  font-size: 0.7rem;
  color: var(--seal);
  font-weight: 650;
}
.name {
  font-weight: 650;
}
.focus {
  font-size: 0.88rem;
  color: var(--ink-soft);
}
.meta {
  font-size: 0.78rem;
  color: var(--ink-faint);
}
.state {
  font-size: 0.8rem;
  font-weight: 650;
  color: var(--ink-soft);
}
.person[aria-pressed='true'] .state {
  color: var(--c, var(--ink));
}
</style>
