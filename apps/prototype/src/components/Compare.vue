<script setup lang="ts">
import type { Lang } from '@huquqim/engine'
import { ui } from '../i18n'
import { goCabinet } from '../store'
defineProps<{ lang: Lang }>()

const rows = [
  {
    q: { uz: 'Qaysi hujjat kerak', ru: 'Какой нужен документ' },
    them: { uz: '800 dan ortiq shablondan oʻzingiz tanlaysiz', ru: 'Выбираете сами из 800+ шаблонов' },
    us: { uz: 'Vaziyatni oʻz soʻzlaringiz bilan yozasiz, SI yoʻlni aniqlaydi', ru: 'Пишете своими словами, ИИ определяет маршрут' },
  },
  {
    q: { uz: 'Qayerga topshirish', ru: 'Куда подавать' },
    them: { uz: 'Oʻzingiz aniqlaysiz', ru: 'Определяете сами' },
    us: { uz: 'Aniq idora, tuman va javob muddati', ru: 'Конкретный орган, район и срок ответа' },
  },
  {
    q: { uz: 'Hujjatni toʻldirish', ru: 'Заполнение' },
    them: { uz: 'Har bir maydon qoʻlda', ru: 'Каждое поле вручную' },
    us: { uz: 'OneID va MIB.UZ dan avtomatik, qarz va neustoyka hisoblangan', ru: 'Автоматически из OneID и MIB.UZ, долг и неустойка посчитаны' },
  },
  {
    q: { uz: 'Topshirish', ru: 'Подача' },
    them: { uz: 'Hujjat yuklab olinadi, topshirish sizda', ru: 'Документ скачивается, подача на вас' },
    us: { uz: 'Bir tugma - E-IMZO bilan idoraga', ru: 'Одна кнопка - в орган с E-IMZO' },
  },
  {
    q: { uz: 'Muddatlar', ru: 'Сроки' },
    them: { uz: 'Muddatlarni oʻzingiz hisoblaysiz va eslab qolasiz', ru: 'Сроки считаете и помните сами' },
    us: { uz: 'Qonuniy muddatlar kalendari, eslatmalar va telefon kalendariga eksport', ru: 'Календарь сроков по закону, напоминания и экспорт в календарь телефона' },
  },
  {
    q: { uz: 'Joriy ish', ru: 'Текущее дело' },
    them: { uz: 'Har bir hujjat alohida shablon, ish tushunchasi yoʻq', ru: 'Каждый документ - отдельный шаблон, понятия дела нет' },
    us: { uz: 'Kabinetda bosqich, tarix, hujjatlar va idoralar javoblari', ru: 'В кабинете этап, история, документы и ответы органов' },
  },
  {
    q: { uz: 'Javobdan keyin', ru: 'После ответа' },
    them: { uz: 'Konstruktor vazifasiga kirmaydi', ru: 'Вне задачи конструктора' },
    us: { uz: 'Muddat kuzatiladi, javob kelmasa keyingi bosqich', ru: 'Срок отслеживается, без ответа - следующая ступень' },
  },
  {
    q: { uz: 'Murakkab holat', ru: 'Сложный случай' },
    them: { uz: 'Yuristni oʻzingiz qidirasiz', ru: 'Юриста ищете сами' },
    us: { uz: 'Mediator yoki yurist butun ish tarixi bilan', ru: 'Медиатор или юрист со всей историей дела' },
  },
]
</script>

<template>
  <div class="cmp">
    <div class="row head" aria-hidden="true">
      <span></span>
      <span class="them-h">Yurxizmat.uz</span>
      <span class="us-h">Huquqim.uz</span>
    </div>
    <div v-for="(r, i) in rows" :key="i" class="row" :style="{ '--i': i }">
      <span class="q">{{ r.q[lang] }}</span>
      <span class="them"><span class="sr-only">Yurxizmat.uz - </span>{{ r.them[lang] }}</span>
      <span class="us"><span class="sr-only">Huquqim.uz - </span>{{ r.us[lang] }}</span>
    </div>
    <button class="btn cta" @click="goCabinet()">{{ ui('cmpCta', lang) }}</button>
    <p class="note">{{ ui('cmpNote', lang) }} <a href="https://www.spot.uz/ru/2022/08/26/yurxizmat" target="_blank" rel="noopener">spot.uz</a></p>
  </div>
</template>

<style scoped>
.cmp {
  margin-top: 2.4rem;
}
.row {
  display: grid;
  grid-template-columns: 12rem minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 1.25rem;
  padding: 1rem 0;
  border-bottom: 1px solid var(--rule);
  align-items: baseline;
}
.row.head {
  padding: 0 0 0.6rem;
  font-weight: 700;
  border-bottom: 2px solid var(--ink);
}
.them-h {
  color: var(--ink-faint);
}
.us-h {
  color: var(--alimony);
}
.q {
  font-weight: 650;
}
.them {
  color: var(--ink-faint);
}
.us {
  position: relative;
  padding-left: 1.6rem;
  font-weight: 550;
}
.us::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.35em;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--alimony);
  box-shadow: 0 0 0 4px rgba(200, 71, 58, 0.15);
}
.cta {
  margin-top: 1.6rem;
}
.note {
  margin-top: 1rem;
  font-size: 0.85rem;
  color: var(--ink-faint);
  max-width: 70ch;
}
@media (max-width: 760px) {
  .row {
    grid-template-columns: 1fr;
    gap: 0.3rem;
  }
  .row.head {
    display: none;
  }
  .them::before {
    content: 'Yurxizmat - ';
    font-weight: 650;
  }
}
</style>
