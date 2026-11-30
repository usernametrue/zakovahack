<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { t } from '@huquqim/engine'
import { state, open } from '../store'
import { routes } from '../routes'
import { ui } from '../i18n'
import HeroMap from '../components/HeroMap.vue'
import Guilloche from '../components/Guilloche.vue'
import DocSheet from '../components/DocSheet.vue'
import TopBar from '../components/TopBar.vue'
import SiteFooter from '../components/SiteFooter.vue'
import Compare from '../components/Compare.vue'
import { goCabinet, state as st } from '../store'
import IntegrationHub from '../components/IntegrationHub.vue'

const lang = computed(() => state.lang)
const focus = ref<string | null>(null)

const tickets = computed(() =>
  Object.values(routes).flatMap((r) => r.entries.map((e) => ({ route: r, entry: e }))),
)

const facts = [
  {
    uz: 'Korrupsiyaga qarshi kurashish agentligi 2025-yilda kelgan 5 256 murojaatdan 3 720 tasini boshqa idoralarga yoʻnaltirdi.',
    ru: 'Агентство по противодействию коррупции в 2025 году перенаправило в другие органы 3 720 из 5 256 обращений.',
    figure: '71%',
    src: 'aca.uz',
    href: 'https://aca.uz/oz/2025-yil-davomida-kelib-tushgan-murojaatlarining-korib-chiqilishi-boyicha-malumot',
  },
  {
    uz: 'Aliment boʻyicha ijro hujjatlari 2018-yildagi 240 mingdan 2025-yil oʻrtasiga kelib 348 mingdan oshdi.',
    ru: 'Исполнительных документов по алиментам стало больше 348 тысяч к середине 2025 года против 240 тысяч в 2018-м.',
    figure: '+45%',
    src: 'anhor.uz',
    href: 'https://anhor.uz/news/uzbekistan-377/',
  },
  {
    uz: 'Bitta davlat ijrochisiga oyiga oʻrtacha shuncha aliment ishi toʻgʻri keladi.',
    ru: 'Столько алиментных дел в месяц в среднем приходится на одного исполнителя.',
    figure: '147',
    src: 'anhor.uz',
    href: 'https://anhor.uz/news/uzbekistan-377/',
  },
]

const how = [
  { uz: 'Bir nechta oddiy savol: qanday hujjat bor, necha oydan beri toʻlanmayapti.', ru: 'Несколько простых вопросов: какой есть документ, сколько месяцев не платят.' },
  { uz: 'Barcha yoʻllar muddati bilan: kelishuv, mediatsiya, idora yoki sud.', ru: 'Все пути со сроками: соглашение, медиация, орган или суд.' },
  { uz: 'Toʻgʻri manzil va qonun moddalari bilan tayyor ariza.', ru: 'Готовое заявление с правильным адресатом и статьями закона.' },
  { uz: 'Qayerga va qanday topshirish, nimani ilova qilish kerak.', ru: 'Куда и как подать, что приложить.' },
  { uz: 'Javob muddatini kuzatamiz va xatni oddiy tilda tushuntiramiz.', ru: 'Следим за сроком ответа и объясняем письмо простым языком.' },
  { uz: 'Bajarilmasa, keyingi bosqich: shikoyat, jamgʻarma yoki yurist.', ru: 'Если не исполняется, следующая ступень: жалоба, фонд или юрист.' },
]

const sampleVars = computed(() =>
  lang.value === 'uz'
    ? { monthsUnpaid: '[oylar soni]', debt: '[summa]', penalty: '[summa]' }
    : { monthsUnpaid: '[число]', debt: '[сумма]', penalty: '[сумма]' },
)

// Draws the "how it works" line once it scrolls into view
const howEl = ref<HTMLElement | null>(null)
const howSeen = ref(false)
const docEl = ref<HTMLElement | null>(null)
const docSeen = ref(false)
let io: IntersectionObserver | null = null
onMounted(() => {
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        if (e.target === howEl.value) howSeen.value = true
        if (e.target === docEl.value) docSeen.value = true
      }
    },
    { threshold: 0.15 },
  )
  if (howEl.value) io.observe(howEl.value)
  if (docEl.value) io.observe(docEl.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <TopBar />
  <main>
    <section class="hero">
      <Guilloche class="rosette" :size="760" />
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <h1>{{ ui('heroTitle', lang) }}</h1>
          <p class="lead">{{ ui('heroLead', lang) }}</p>
          <div class="enter-block">
            <button class="enter-big" @click="goCabinet()">
              <span class="eb-mark" aria-hidden="true">ID</span>
              <span class="eb-text">
                <b>{{ st.user ? ui('cabinet', lang) : ui('loginOneId', lang) }}</b>
                <small>{{ ui('heroEnterSub', lang) }}</small>
              </span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </button>
          </div>
          <p class="pick" id="pick">{{ ui('heroTry', lang) }}</p>
          <ul class="tickets" aria-labelledby="pick">
            <li v-for="tk in tickets" :key="tk.entry.id">
              <button
                class="ticket"
                :style="{ '--c': tk.route.color }"
                @click="open(tk.route.id, tk.entry.id, true)"
                @mouseenter="focus = tk.route.id"
                @mouseleave="focus = null"
                @focus="focus = tk.route.id"
                @blur="focus = null"
              >
                <span class="t-line">{{ t(tk.route.title, lang) }}</span>
                <span class="t-title">{{ t(tk.entry.title, lang) }}</span>
                <span class="t-hint">{{ t(tk.entry.hint, lang) }}</span>
                <svg class="t-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h11M12 6l6 6-6 6" /></svg>
              </button>
            </li>
          </ul>
          <p class="free">{{ ui('free', lang) }}</p>
        </div>
        <div class="hero-map">
          <HeroMap :lang="lang" :focus="focus" />
        </div>
      </div>
    </section>

    <section class="problem">
      <div class="wrap two">
        <div>
          <h2>{{ ui('problemTitle', lang) }}</h2>
          <p class="sub">{{ ui('problemLead', lang) }}</p>
        </div>
        <ul class="ledger">
          <li v-for="f in facts" :key="f.figure">
            <span class="fig">{{ f.figure }}</span>
            <span class="txt">{{ f[lang] }} <a :href="f.href" target="_blank" rel="noopener">{{ f.src }}</a></span>
          </li>
        </ul>
      </div>
    </section>

    <section id="diff" class="diff">
      <div class="wrap">
        <h2>{{ ui('cmpTitle', lang) }}</h2>
        <p class="sub narrow">{{ ui('cmpLead', lang) }}</p>
        <Compare :lang="lang" />
      </div>
    </section>

    <section id="how" class="how" ref="howEl" :class="{ seen: howSeen }">
      <div class="wrap">
        <h2>{{ ui('howTitle', lang) }}</h2>
        <p class="sub narrow">{{ ui('howLead', lang) }}</p>
        <ol class="stations">
          <li v-for="(s, i) in routes.alimony.stations" :key="s.id" :style="{ '--i': i }">
            <span class="dot" aria-hidden="true"></span>
            <span class="n">{{ i + 1 }}</span>
            <h3>{{ t(s.title, lang) }}</h3>
            <p>{{ how[i][lang] }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="doc" ref="docEl">
      <div class="wrap two doc-grid">
        <div class="doc-copy">
          <h2>{{ ui('docTitle', lang) }}</h2>
          <p class="sub">{{ ui('docLead', lang) }}</p>
          <button class="btn" @click="open('alimony', 'not-paying', true)">{{ t(routes.alimony.entries[0].title, lang) }}</button>
        </div>
        <div class="doc-stack">
          <div class="under" aria-hidden="true"></div>
          <DocSheet v-if="docSeen" :route="routes.alimony" doc-id="officer-request" :lang="lang" :vars="sampleVars" compact />
        </div>
      </div>
    </section>

    <section id="hub" class="hubsec">
      <div class="wrap">
        <div class="hub-head">
          <h2>{{ ui('hubTitle', lang) }}</h2>
          <span class="plan">{{ ui('hubPlan', lang) }}</span>
        </div>
        <p class="sub narrow">{{ ui('hubLead', lang) }}</p>
        <IntegrationHub :lang="lang" />
      </div>
    </section>

    <section id="lines" class="lines">
      <div class="wrap">
        <h2>{{ ui('linesTitle', lang) }}</h2>
        <p class="sub narrow">{{ ui('linesLead', lang) }}</p>
        <ul class="line-list">
          <li v-for="r in Object.values(routes)" :key="r.id">
            <button class="line-row" :style="{ '--c': r.color }" @click="open(r.id, r.entries[0].id, true)">
              <span class="lr-name">{{ t(r.title, lang) }}</span>
              <svg class="lr-track" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
                <line x1="8" y1="12" :x2="r.id === 'salary' ? 300 : 392" y2="12" class="solid" />
                <line v-if="r.id === 'salary'" x1="300" y1="12" x2="392" y2="12" class="dash" />
              </svg>
              <span class="lr-stops">
                <span v-for="s in r.stations" :key="s.id">{{ t(s.title, lang) }}</span>
              </span>
              <span class="chip">{{ r.id === 'salary' ? ui('pretrial', lang) : ui('full', lang) }}</span>
            </button>
          </li>
          <li>
            <div class="line-row next" style="--c: var(--guilloche)">
              <span class="lr-name">{{ ui('linesNext', lang) }}</span>
              <svg class="lr-track" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
                <line x1="8" y1="12" x2="392" y2="12" class="dash" />
              </svg>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <section id="people" class="people">
      <div class="wrap two">
        <div>
          <h2>{{ ui('peopleTitle', lang) }}</h2>
          <p class="sub">{{ ui('peopleLead', lang) }}</p>
        </div>
        <div class="roles">
          <div class="role">
            <h3>{{ lang === 'uz' ? 'Mediator' : 'Медиатор' }}</h3>
            <p>{{ lang === 'uz' ? 'Sudgacha kelishishga yordam beradi. Adliya vazirligi reestridagi mediatorlar.' : 'Помогает договориться до суда. Медиаторы из реестра Минюста.' }}</p>
          </div>
          <div class="role">
            <h3>{{ lang === 'uz' ? 'Yurist' : 'Юрист' }}</h3>
            <p>{{ lang === 'uz' ? 'Qarzdor chet elda, otalik boʻyicha nizo yoki ijrochi ishlamasa ulanadi.' : 'Подключается, если должник за границей, есть спор об отцовстве или исполнитель бездействует.' }}</p>
          </div>
        </div>
      </div>
    </section>
  </main>
  <SiteFooter />
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 2.5rem 0 4.5rem;
}
.rosette {
  position: absolute;
  right: -200px;
  top: -170px;
  opacity: 0.85;
  pointer-events: none;
}
.hero-grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 3rem;
  align-items: center;
}
h1 {
  font-size: var(--step-4);
  letter-spacing: -0.045em;
  line-height: 0.95;
  max-width: 9ch;
}
.lead {
  margin-top: 1.4rem;
  font-size: var(--step-1);
  line-height: 1.45;
  color: var(--ink-soft);
  max-width: 34ch;
}
.enter-block {
  margin-top: 2rem;
}
.enter-big {
  width: 100%;
  max-width: 34rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.9rem 1.4rem 0.9rem 0.9rem;
  border: 0;
  border-radius: 18px;
  background: var(--ink);
  color: var(--paper);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.25s;
}
.enter-big:hover {
  background: #26314f;
}
.eb-mark {
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--paper);
  color: var(--ink);
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.04em;
}
.eb-text {
  display: grid;
  gap: 0.15rem;
  flex: 1;
}
.eb-text b {
  font-size: 1.3rem;
  letter-spacing: -0.02em;
}
.eb-text small {
  color: #b9c0cf;
  font-size: 0.88rem;
}
.enter-big svg {
  width: 26px;
  fill: none;
  stroke: var(--alimony);
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.3s var(--ease);
}
.enter-big:hover svg {
  transform: translateX(4px);
}
.pick {
  margin-top: 2rem;
  color: var(--ink-soft);
  font-weight: 600;
}
.tickets {
  list-style: none;
  padding: 0;
  margin: 0.8rem 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}
.ticket {
  position: relative;
  width: 100%;
  height: 100%;
  text-align: left;
  display: grid;
  gap: 0.15rem;
  padding: 0.85rem 2.6rem 0.9rem 1.15rem;
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-left: 6px solid var(--c);
  border-radius: 0 var(--r-ticket) var(--r-ticket) 0;
  cursor: pointer;
  transition: border-color 0.25s, background-color 0.25s, translate 0.25s var(--ease);
}
.ticket::before,
.ticket::after {
  content: '';
  position: absolute;
  right: 2rem;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--paper);
  border: 1px solid var(--rule);
}
.ticket::before {
  top: -6px;
}
.ticket::after {
  bottom: -6px;
}
.ticket:hover,
.ticket:focus-visible {
  translate: 4px 0;
  border-color: var(--c);
}
.t-line {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--c);
}
.t-title {
  font-weight: 650;
  font-size: 1.05rem;
  line-height: 1.25;
}
.t-hint {
  font-size: 0.85rem;
  color: var(--ink-soft);
  line-height: 1.35;
}
.t-go {
  position: absolute;
  right: 0.7rem;
  top: 50%;
  translate: 0 -50%;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: var(--ink-faint);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.free {
  margin-top: 1rem;
  font-size: var(--step--1);
  color: var(--ink-faint);
}

section h2 {
  font-size: var(--step-3);
  max-width: 18ch;
}
.sub {
  margin-top: 1rem;
  color: var(--ink-soft);
  font-size: 1.08rem;
  max-width: 44ch;
}
.sub.narrow {
  max-width: 56ch;
}
.two {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 3rem;
  align-items: start;
}

.problem {
  padding: 5rem 0;
  border-top: 1px solid var(--rule);
}
.ledger {
  list-style: none;
  margin: 0;
  padding: 0;
}
.ledger li {
  display: grid;
  grid-template-columns: 6.5rem 1fr;
  gap: 1.25rem;
  align-items: baseline;
  padding: 1.1rem 0;
  border-bottom: 1px dashed var(--rule);
}
.ledger li:first-child {
  border-top: 1px dashed var(--rule);
}
.fig {
  font-size: var(--step-2);
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--alimony);
  font-variant-numeric: tabular-nums;
}
.txt a {
  font-size: 0.8rem;
  color: var(--ink-faint);
  margin-left: 0.3rem;
}

.how {
  padding: 5rem 0;
  background: var(--ink);
  color: var(--paper);
}
.how .sub {
  color: #b9c0cf;
}
.stations {
  --track: 14px;
  position: relative;
  list-style: none;
  padding: 0;
  margin: 3.2rem 0 0;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 1.25rem;
}
.stations::before {
  content: '';
  position: absolute;
  left: 9px;
  right: calc((100% - 6.25rem) / 6 - 9px);
  top: calc(var(--track) - 3px);
  height: 6px;
  border-radius: 3px;
  background: var(--alimony);
  clip-path: inset(0 100% 0 0);
  transition: clip-path 1.6s var(--ease);
}
.how.seen .stations::before {
  clip-path: inset(0 0 0 0);
}
.stations li {
  position: relative;
  padding-top: 2.6rem;
}
.stations .dot {
  position: absolute;
  top: calc(var(--track) - 9px);
  left: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--ink);
  border: 4px solid #59627a;
  transition: border-color 0.3s calc(var(--i) * 0.25s + 0.1s), background-color 0.3s calc(var(--i) * 0.25s + 0.1s);
}
.how.seen .stations .dot {
  border-color: var(--paper);
  background: var(--paper);
}
.stations .n {
  font-size: 0.8rem;
  color: #8f97aa;
  font-variant-numeric: tabular-nums;
}
.stations h3 {
  font-size: 1.15rem;
  margin: 0.2rem 0 0.4rem;
}
.stations p {
  font-size: 0.92rem;
  color: #c6ccd8;
  line-height: 1.45;
}

.doc {
  padding: 5.5rem 0;
  overflow: hidden;
}
.doc-grid {
  align-items: center;
}
.doc-copy .btn {
  margin-top: 1.8rem;
}
.doc-stack {
  position: relative;
  min-height: 520px;
}
.doc-stack .under {
  position: absolute;
  inset: 22px -18px -14px 26px;
  background: var(--paper-deep);
  border-radius: 4px;
  rotate: 2.2deg;
}
.doc-stack :deep(.sheet) {
  position: relative;
  animation: slip 0.9s var(--ease) both;
}
@keyframes slip {
  from {
    opacity: 0;
    translate: 0 40px;
    rotate: -1.5deg;
  }
  to {
    opacity: 1;
    translate: 0 0;
    rotate: -0.6deg;
  }
}

.diff {
  padding: 5rem 0;
  border-top: 1px solid var(--rule);
}
.hubsec {
  padding: 5rem 0;
  background: var(--ink);
  color: var(--paper);
}
.hubsec .sub {
  color: #b9c0cf;
}
.hub-head {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
.plan {
  border: 1.5px dashed #8f97aa;
  color: #c6ccd8;
  border-radius: 999px;
  padding: 0.15rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 650;
}
.lines {
  padding: 5rem 0;
  border-top: 1px solid var(--rule);
}
.line-list {
  list-style: none;
  padding: 0;
  margin: 2.4rem 0 0;
  display: grid;
  gap: 0.25rem;
}
.line-row {
  width: 100%;
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr) auto;
  grid-template-areas: 'name track chip' 'name stops chip';
  align-items: center;
  column-gap: 1.5rem;
  padding: 1rem 0.75rem;
  background: none;
  border: 0;
  border-bottom: 1px solid var(--rule);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s;
}
.line-row:hover {
  background: var(--paper-deep);
}
.line-row.next {
  cursor: default;
}
.line-row.next:hover {
  background: none;
}
.lr-name {
  grid-area: name;
  font-weight: 700;
  font-size: 1.15rem;
}
.lr-track {
  grid-area: track;
  width: 100%;
  height: 20px;
}
.lr-track line {
  stroke: var(--c);
  stroke-width: 8;
  stroke-linecap: round;
}
.lr-track .dash {
  stroke-dasharray: 2 14;
  stroke-width: 6;
}
.lr-stops {
  grid-area: stops;
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.78rem;
  color: var(--ink-soft);
  flex-wrap: wrap;
}
.line-row .chip {
  grid-area: chip;
}

.people {
  padding: 5rem 0 6rem;
  border-top: 1px solid var(--rule);
}
.roles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
.role {
  padding: 1.4rem;
  border: 1px solid var(--rule);
  border-radius: var(--r-panel);
  background: var(--sheet);
}
.role h3 {
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
}
.role p {
  color: var(--ink-soft);
  font-size: 0.95rem;
}

@media (max-width: 920px) {
  .hero-grid,
  .two {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  .hero-map {
    max-width: 560px;
  }
  .rosette {
    right: -320px;
    top: -260px;
  }
  .stations {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .stations::before {
    left: 6px;
    right: auto;
    top: 10px;
    bottom: 10px;
    width: 6px;
    height: auto;
    clip-path: inset(0 0 100% 0);
  }
  .stations li {
    padding: 0 0 1.4rem 2.2rem;
  }
  .stations .dot {
    top: 2px;
    left: 0;
  }
  .doc-stack {
    min-height: 0;
  }
}
@media (max-width: 560px) {
  .tickets {
    grid-template-columns: 1fr;
  }
  .roles {
    grid-template-columns: 1fr;
  }
  .line-row {
    grid-template-columns: 1fr auto;
    grid-template-areas: 'name chip' 'track track' 'stops stops';
    row-gap: 0.5rem;
  }
  .lr-stops {
    display: none;
  }
  .ledger li {
    grid-template-columns: 4.8rem 1fr;
  }
}
</style>
