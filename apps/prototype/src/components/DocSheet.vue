<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { t, type Lang, type Route } from '@huquqim/engine'
import Seal from './Seal.vue'
import { ui } from '../i18n'
import { fullDate } from '../format'

const props = defineProps<{ route: Route; docId: string; lang: Lang; vars: Record<string, string | number>; fills?: Record<string, string>; compact?: boolean }>()
const doc = computed(() => props.route.documents[props.docId])
const play = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (play.value = true), 350)))

// Splits text so that [key|label] placeholders render as auto-filled values or as blanks to fill in
const parts = (s: string) =>
  s.split(/(\[[^\]]+\])/g).map((p) => {
    if (!p.startsWith('[')) return { blank: false, filled: false, text: p }
    const inner = p.slice(1, -1)
    const [key, label] = inner.includes('|') ? inner.split('|') : ['', inner]
    const value = key ? props.fills?.[key] : undefined
    return value ? { blank: false, filled: true, text: value } : { blank: true, filled: false, text: label }
  })
const filledCount = computed(() => {
  const all = [t(doc.value.addressee, props.lang), t(doc.value.body, props.lang, props.vars)].flatMap(parts)
  return { filled: all.filter((p) => p.filled).length, blank: all.filter((p) => p.blank).length }
})
defineExpose({ filledCount })
const paragraphs = computed(() => t(doc.value.body, props.lang, props.vars).split('\n\n').map(parts))
const today = computed(() => fullDate(new Date()))
</script>

<template>
  <article class="sheet" :class="{ compact: props.compact }">
    <div class="addressee">
      <span v-for="(p, i) in parts(t(doc.addressee, lang))" :key="i" :class="{ blank: p.blank, filled: p.filled }">{{ p.text }}</span>
      <span class="from">{{ lang === 'uz' ? 'dan' : 'от' }} <span v-if="fills?.fio" class="filled">{{ [fills.fio, fills.address, fills.phone].filter(Boolean).join(', ') }}</span><span v-else class="blank">{{ lang === 'uz' ? 'F.I.Sh., manzil, telefon' : 'Ф.И.О., адрес, телефон' }}</span></span>
    </div>
    <h3 class="title">{{ t(doc.title, lang) }}</h3>
    <p v-for="(para, i) in paragraphs" :key="i" class="para">
      <span v-for="(p, j) in para" :key="j" :class="{ blank: p.blank, filled: p.filled }">{{ p.text }}</span>
    </p>
    <div v-if="doc.attachments?.length" class="att">
      <p class="att-h">{{ ui('attachments', lang) }}:</p>
      <ol>
        <li v-for="(a, i) in doc.attachments" :key="i">{{ t(a, lang) }}</li>
      </ol>
    </div>
    <div class="sign">
      <span>{{ today }}</span>
      <span class="line">{{ lang === 'uz' ? 'imzo' : 'подпись' }}</span>
    </div>
    <Seal class="stamp" :lang="lang" :play="play" />
    <p class="foot">{{ ui('docDisclaimer', lang) }}</p>
  </article>
</template>

<style scoped>
.sheet {
  position: relative;
  background: var(--sheet);
  color: #1d2233;
  font-family: var(--serif);
  font-size: 0.96rem;
  line-height: 1.72;
  padding: 2.6rem 2.6rem 2rem;
  border-radius: 4px;
  box-shadow: 0 1px 0 var(--rule), 0 18px 40px -28px rgba(23, 32, 58, 0.45);
  max-width: 42rem;
}
.sheet.compact {
  font-size: 0.86rem;
  padding: 1.8rem 1.8rem 1.4rem;
}
.addressee {
  margin-left: auto;
  width: min(19rem, 100%);
  display: block;
  font-size: 0.92em;
  margin-bottom: 1.6rem;
}
.from {
  display: block;
  margin-top: 0.3rem;
}
.title {
  font-family: var(--serif);
  font-weight: 600;
  font-size: 1.08em;
  letter-spacing: 0;
  text-align: center;
  line-height: 1.35;
  margin: 0 auto 1.2rem;
  max-width: 28rem;
}
.para {
  text-indent: 1.6em;
  margin-bottom: 0.7rem;
  text-align: justify;
  hyphens: auto;
}
.blank {
  background: linear-gradient(transparent 62%, rgba(59, 61, 191, 0.14) 62%);
  border-bottom: 1px dashed rgba(59, 61, 191, 0.55);
  color: #31339a;
  padding: 0 0.15em;
  font-style: italic;
}
.filled {
  background: linear-gradient(transparent 62%, rgba(31, 138, 112, 0.16) 62%);
  color: #145c4b;
  padding: 0 0.1em;
  background-repeat: no-repeat;
  animation: ink-in 0.6s var(--ease) both;
}
@keyframes ink-in {
  from {
    color: transparent;
    background-size: 0 100%;
  }
  to {
    background-size: 100% 100%;
  }
}
.att {
  margin-top: 1rem;
  font-size: 0.92em;
}
.att-h {
  font-weight: 600;
}
.att ol {
  margin: 0.2rem 0 0;
  padding-left: 1.3rem;
}
.sign {
  display: flex;
  justify-content: space-between;
  align-items: end;
  margin-top: 2rem;
  font-size: 0.9em;
}
.sign .line {
  min-width: 9rem;
  border-top: 1px solid #1d2233;
  text-align: center;
  font-size: 0.78em;
  color: var(--ink-faint);
  padding-top: 0.15rem;
}
.stamp {
  position: absolute;
  right: 9.5rem;
  bottom: 2.4rem;
  pointer-events: none;
}
.foot {
  margin-top: 1.4rem;
  font-family: var(--sans);
  font-size: 0.75rem;
  color: var(--ink-faint);
}
@media (max-width: 560px) {
  .sheet {
    padding: 1.6rem 1.2rem 1.2rem;
    font-size: 0.88rem;
  }
  .stamp {
    right: 6rem;
  }
  .para {
    text-align: left;
  }
}
</style>
