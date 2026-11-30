import type { Input, Lang, L } from '@huquqim/engine'

// Prototype stand-in for the LLM classifier from the PRD: runs in the browser on keywords and numbers,
// nothing is sent anywhere. The target product replaces this module with a server-side model.

export interface Fact {
  label: L
  value?: L | string
}

export interface Analysis {
  routeId: string
  entryId: string
  inputs: Input[]
  facts: Fact[]
  missing: L[]
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w))

function numberBefore(t: string, units: string[]): number | null {
  const re = new RegExp(`(\\d[\\d\\s.,]*)\\s*(?:${units.join('|')})`, 'i')
  const m = t.match(re)
  if (!m) return null
  const n = Number(m[1].replace(/[\s.,]/g, ''))
  return Number.isFinite(n) && n > 0 ? n : null
}

function money(t: string): number | null {
  const mln = t.match(/(\d+(?:[.,]\d+)?)\s*(?:mln|млн)/i)
  if (mln) return Math.round(Number(mln[1].replace(',', '.')) * 1_000_000)
  const ming = t.match(/(\d+(?:[.,]\d+)?)\s*(?:ming|тыс)/i)
  if (ming) return Math.round(Number(ming[1].replace(',', '.')) * 1_000)
  return numberBefore(t, ['soʻm', "so'm", 'som', 'sum', 'сум'])
}

const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

export function analyze(text: string): Analysis | null {
  const t = text.toLowerCase().replace(/[ʻʼ'`]/g, "'")
  if (t.trim().length < 8) return null

  const alimony = has(t, ['aliment', 'алимент', 'bola', 'farzand', 'ребён', 'ребен', 'дет', 'otasi', 'отец'])
  const salary = has(t, ['ish haqi', 'oylik', 'maosh', 'зарплат', 'заработ', 'ish beruvchi', 'работодат', 'hisob-kitob', 'расчёт', 'расчет', "ta'til", 'отпускн'])
  const facts: Fact[] = []
  const missing: L[] = []
  const inputs: Input[] = []

  if (salary && !alimony) {
    facts.push({ label: { uz: 'Yoʻnalish', ru: 'Направление' }, value: { uz: 'Ish haqi', ru: 'Зарплата' } })
    const kind = has(t, ['boʻshat', "bo'shat", 'uvol', 'увол', 'hisob-kitob', 'расчёт', 'расчет']) ? 'final' : has(t, ["ta'til", 'отпуск']) ? 'vacation' : 'salary'
    inputs.push({ optionId: kind })
    facts.push({ label: { uz: 'Nima toʻlanmagan', ru: 'Что не выплатили' }, value: { salary: { uz: 'Oylik', ru: 'Зарплата' }, final: { uz: 'Hisob-kitob', ru: 'Расчёт' }, vacation: { uz: 'Taʼtil puli', ru: 'Отпускные' } }[kind] })
    const amount = money(t)
    if (amount) {
      inputs.push({ value: amount })
      facts.push({ label: { uz: 'Summa', ru: 'Сумма' }, value: fmt(amount) })
      const days = numberBefore(t, ['kun', 'дн', 'день', 'дня']) ?? ((numberBefore(t, ['oy', 'мес']) ?? 0) * 30 || null)
      if (days) {
        inputs.push({ value: days })
        facts.push({ label: { uz: 'Kechikish', ru: 'Задержка' }, value: { uz: `${days} kun`, ru: `${days} дн.` } })
      } else missing.push({ uz: 'Necha kun kechikkani', ru: 'Сколько дней задержка' })
    } else missing.push({ uz: 'Toʻlanmagan summa', ru: 'Невыплаченная сумма' })
    return { routeId: 'salary', entryId: 'unpaid', inputs, facts, missing }
  }

  if (!alimony) return null
  facts.push({ label: { uz: 'Yoʻnalish', ru: 'Направление' }, value: { uz: 'Aliment', ru: 'Алименты' } })

  // simple negation check so that "решения нет" or "qaror yoʻq" does not count as having a decision
  const noDoc = /(решени\S*|приказ\S*|документ\S*)\s+(ещё\s+|еще\s+)?нет|нет\s+(ни\s+)?(решени|приказ|документ)|без\s+(решени|приказ|документ)|(qaror|buyruq|hujjat)\S*\s+(hali\s+)?yo'q/.test(t)
  const court = !noDoc && has(t, ['sud', 'qaror', 'buyruq', 'суд', 'решени', 'приказ'])
  const notary = !noDoc && has(t, ['notari', 'нотари', 'kelishuv', 'соглашени'])
  const responded = has(t, ['javob keldi', 'xat keldi', 'пришёл ответ', 'пришел ответ', 'ответили', 'письмо'])

  if (responded) {
    facts.push({ label: { uz: 'Vaziyat', ru: 'Ситуация' }, value: { uz: 'Javob keldi', ru: 'Пришёл ответ' } })
    const fromCourt = has(t, ['sud', 'суд'])
    inputs.push({ optionId: fromCourt ? 'court' : 'bpi' })
    return { routeId: 'alimony', entryId: 'response', inputs, facts, missing }
  }

  if (!court && !notary) {
    facts.push({ label: { uz: 'Hujjat', ru: 'Документ' }, value: { uz: 'Yoʻq', ru: 'Нет' } })
    return { routeId: 'alimony', entryId: 'want', inputs, facts, missing: [{ uz: 'Kelisha olasizmi', ru: 'Можно ли договориться' }] }
  }

  inputs.push({ optionId: court ? 'court' : 'notary' })
  facts.push({ label: { uz: 'Hujjat', ru: 'Документ' }, value: court ? { uz: 'Sud qarori', ru: 'Решение суда' } : { uz: 'Kelishuv', ru: 'Соглашение' } })

  const bpi = has(t, ['ijro', 'mib', 'бпи', 'исполнит', 'пристав', 'производств'])
  if (!bpi) {
    missing.push({ uz: 'Ijro ishi ochilganmi', ru: 'Открыто ли производство' })
    return { routeId: 'alimony', entryId: 'not-paying', inputs, facts, missing }
  }
  inputs.push({ optionId: 'yes' })
  facts.push({ label: { uz: 'Ijro ishi', ru: 'Производство' }, value: { uz: 'Ochilgan', ru: 'Открыто' } })

  const months = numberBefore(t, ['oy', 'мес'])
  if (!months) {
    missing.push({ uz: 'Necha oy toʻlanmagani', ru: 'Сколько месяцев не платят' })
    return { routeId: 'alimony', entryId: 'not-paying', inputs, facts, missing }
  }
  inputs.push({ value: months })
  facts.push({ label: { uz: 'Toʻlanmagan', ru: 'Не платят' }, value: { uz: `${months} oy`, ru: `${months} мес.` } })

  const monthly = money(t)
  if (monthly) {
    inputs.push({ optionId: 'fixed' }, { value: monthly })
    facts.push({ label: { uz: 'Oyiga', ru: 'В месяц' }, value: fmt(monthly) })
  } else missing.push({ uz: 'Oylik summa', ru: 'Сумма в месяц' })

  return { routeId: 'alimony', entryId: 'not-paying', inputs, facts, missing }
}

export const examples: Record<Lang, string[]> = {
  uz: [
    'Sud aliment undirgan, MIBda ijro ishi ochilgan, lekin 3 oydan beri pul kelmayapti. Oyiga 1 200 000 soʻm boʻlishi kerak.',
    'Ishdan boʻshatishdi, 4 500 000 soʻm hisob-kitobni 20 kundan beri berishmayapti.',
  ],
  ru: [
    'Суд назначил алименты, в БПИ открыто производство, но 3 месяца нет денег. Должны платить 1 200 000 сум в месяц.',
    'Меня уволили, расчёт 4 500 000 сум не выплачивают уже 20 дней.',
  ],
}
