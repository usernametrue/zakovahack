<script setup lang="ts">
import type { Lang } from '@huquqim/engine'
import { ui } from '../i18n'
import { goCabinet } from '../store'
defineProps<{ lang: Lang }>()

const rows = [
  {
    q: { uz: 'Qaysi hujjat kerak', ru: 'Какой нужен документ' },
    them: { uz: 'Tanishlardan soʻraydi yoki yurist qidiradi', ru: 'Спрашивает знакомых или ищет юриста' },
    us: { uz: 'Vaziyatni oʻz soʻzlaringiz bilan aytasiz, yoʻl tayyor', ru: 'Рассказываете своими словами, маршрут готов' },
  },
  {
    q: { uz: 'Qayerga topshirish', ru: 'Куда подавать' },
    them: { uz: 'Idoralar orasida yuradi, qayta yoʻnaltiriladi', ru: 'Ходит между органами, его перенаправляют' },
    us: { uz: 'Aniq idora, tuman va javob muddati', ru: 'Конкретный орган, район и срок ответа' },
  },
  {
    q: { uz: 'Hujjatni toʻldirish', ru: 'Заполнение' },
    them: { uz: 'Namunani qidirib, oʻzi yozadi', ru: 'Ищет образец и пишет сам' },
    us: { uz: 'OneID va MIB.UZ dan avtomatik, qarz va neustoyka hisoblangan', ru: 'Автоматически из OneID и MIB.UZ, долг и неустойка посчитаны' },
  },
  {
    q: { uz: 'Topshirish', ru: 'Подача' },
    them: { uz: 'Chop etib, navbatda turib olib boradi', ru: 'Печатает и несёт сам, стоит в очереди' },
    us: { uz: 'Bir tugma - E-IMZO bilan idoraga', ru: 'Одна кнопка - в орган с E-IMZO' },
  },
  {
    q: { uz: 'Muddatlar', ru: 'Сроки' },
    them: { uz: 'Eslab qolishga harakat qiladi', ru: 'Пытается запомнить' },
    us: { uz: 'Qonuniy muddatlar kalendari, eslatmalar va telefon kalendariga eksport', ru: 'Календарь сроков по закону, напоминания и экспорт в календарь телефона' },
  },
  {
    q: { uz: 'Joriy ish', ru: 'Текущее дело' },
    them: { uz: 'Qogʻozlar papkada, tarix xotirada', ru: 'Бумаги в папке, история в голове' },
    us: { uz: 'Kabinetda bosqich, tarix, hujjatlar va idoralar javoblari', ru: 'В кабинете этап, история, документы и ответы органов' },
  },
  {
    q: { uz: 'Javob kelmasa', ru: 'Если не ответили' },
    them: { uz: 'Keyin nima qilishni bilmaydi', ru: 'Не знает, что делать дальше' },
    us: { uz: 'Keyingi bosqich va shikoyat tayyor', ru: 'Следующая ступень и жалоба уже готовы' },
  },
  {
    q: { uz: 'Murakkab holat', ru: 'Сложный случай' },
    them: { uz: 'Yuristga hammasini boshidan aytib beradi', ru: 'Пересказывает юристу всё с начала' },
    us: { uz: 'Mediator yoki yurist butun ish tarixi bilan', ru: 'Медиатор или юрист получает всю историю дела' },
  },
]
</script>

<template>
  <div class="cmp">
    <div class="row head" aria-hidden="true">
      <span></span>
      <span class="them-h">{{ ui('cmpNow', lang) }}</span>
      <span class="us-h">{{ ui('cmpWith', lang) }}</span>
    </div>
    <div v-for="(r, i) in rows" :key="i" class="row" :style="{ '--i': i }">
      <span class="q">{{ r.q[lang] }}</span>
      <span class="them"><span class="sr-only">{{ ui('cmpNow', lang) }} - </span>{{ r.them[lang] }}</span>
      <span class="us"><span class="sr-only">{{ ui('cmpWith', lang) }} - </span>{{ r.us[lang] }}</span>
    </div>
    <button class="btn cta" @click="goCabinet()">{{ ui('cmpCta', lang) }}</button>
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
  .them {
    text-decoration: line-through;
    text-decoration-color: rgba(123, 131, 148, 0.5);
  }
}
</style>
