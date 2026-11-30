import type { Lang } from '@huquqim/engine'

const months: Record<Lang, string[]> = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
}
const d2 = (n: number) => String(n).padStart(2, '0')

// Intl has no reliable uz-Latn month names in every browser, so dates are formatted by hand
export const longDate = (d: Date, lang: Lang) =>
  lang === 'uz' ? `${d.getFullYear()}-yil ${d.getDate()}-${months.uz[d.getMonth()]}` : `${d.getDate()} ${months.ru[d.getMonth()]} ${d.getFullYear()}`
export const shortDate = (d: Date) => `${d2(d.getDate())}.${d2(d.getMonth() + 1)}`
export const fullDate = (d: Date) => `${d2(d.getDate())}.${d2(d.getMonth() + 1)}.${d.getFullYear()}`
