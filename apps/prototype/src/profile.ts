import { computeVars, formatSum, type Case, type L, type Lang, type Route } from '@huquqim/engine'

// Sample data shown when the person presses "fill from OneID and MIB.UZ" in the prototype.
// Every value is a made-up sample and the UI labels it so; the target product pulls real data
// through OneID and the state systems, only with the person's consent.
export type Source = 'oneid' | 'mib' | 'soliq'

export const sources: Record<Source, L> = {
  oneid: { uz: 'OneID', ru: 'OneID' },
  mib: { uz: 'MIB.UZ', ru: 'MIB.UZ' },
  soliq: { uz: 'Soliq va mehnat bazasi', ru: 'Налоговая и трудовая база' },
}

const same = (s: string): L => ({ uz: s, ru: s })

export const sampleProfile: Record<string, { value: L; source: Source; title: L }> = {
  fio: { value: same('Rahimova Dilnoza Botirovna'), source: 'oneid', title: { uz: 'F.I.Sh.', ru: 'Ф.И.О.' } },
  address: { value: { uz: 'Toshkent sh., Chilonzor t., 9-kvartal, 12-uy, 34-xonadon', ru: 'г. Ташкент, Чиланзарский р-н, 9 квартал, д. 12, кв. 34' }, source: 'oneid', title: { uz: 'Manzil', ru: 'Адрес' } },
  phone: { value: same('+998 90 000 00 00'), source: 'oneid', title: { uz: 'Telefon', ru: 'Телефон' } },
  child: { value: same('Rahimova Madina Sardorovna'), source: 'oneid', title: { uz: 'Bola', ru: 'Ребёнок' } },
  childBirth: { value: same('14.03.2019'), source: 'oneid', title: { uz: 'Tugʻilgan sana', ru: 'Дата рождения' } },
  debtor: { value: same('Rahimov Sardor Akmalovich'), source: 'mib', title: { uz: 'Qarzdor', ru: 'Должник' } },
  debtorAddress: { value: { uz: 'Toshkent sh., Yunusobod t., 4-mavze, 7-uy', ru: 'г. Ташкент, Юнусабадский р-н, 4 массив, д. 7' }, source: 'mib', title: { uz: 'Qarzdor manzili', ru: 'Адрес должника' } },
  debtorInfo: { value: { uz: 'Rasmiy ish joyi maʼlum emas', ru: 'Официальное место работы неизвестно' }, source: 'mib', title: { uz: 'Daromad manbai', ru: 'Источник дохода' } },
  caseNo: { value: same('DEMO-2026-004512'), source: 'mib', title: { uz: 'Ijro ishi', ru: 'Производство' } },
  officer: { value: { uz: 'Yusupov A. B.', ru: 'Юсупову А. Б.' }, source: 'mib', title: { uz: 'Ijrochi', ru: 'Исполнитель' } },
  court: { value: { uz: 'Chilonzor tumanlararo fuqarolik ishlari sudi', ru: 'Чиланзарского межрайонного суда по гражданским делам' }, source: 'mib', title: { uz: 'Sud', ru: 'Суд' } },
  docDate: { value: same('12.02.2026'), source: 'mib', title: { uz: 'Hujjat sanasi', ru: 'Дата документа' } },
  docNo: { value: same('DEMO-2-1145'), source: 'mib', title: { uz: 'Hujjat raqami', ru: 'Номер документа' } },
  district: { value: { uz: 'Chilonzor tumani', ru: 'Чиланзарского районного' }, source: 'mib', title: { uz: 'Tuman', ru: 'Район' } },
  districtNom: { value: { uz: 'Chilonzor tumani', ru: 'Чиланзарский' }, source: 'mib', title: { uz: 'Tuman', ru: 'Район' } },
  region: { value: { uz: 'Toshkent shahar', ru: 'Ташкентского городского' }, source: 'mib', title: { uz: 'Hudud', ru: 'Регион' } },
  employer: { value: same('«Namuna Savdo» MChJ'), source: 'soliq', title: { uz: 'Ish beruvchi', ru: 'Работодатель' } },
  employerFull: { value: { uz: '«Namuna Savdo» MChJ, Toshkent sh., STIR 000000000', ru: 'ООО «Namuna Savdo», г. Ташкент, ИНН 000000000' }, source: 'soliq', title: { uz: 'Ish beruvchi rekvizitlari', ru: 'Реквизиты работодателя' } },
  director: { value: { uz: 'Qodirov B. T.', ru: 'Кадырову Б. Т.' }, source: 'soliq', title: { uz: 'Rahbar', ru: 'Руководитель' } },
  position: { value: { uz: 'sotuvchi-maslahatchi', ru: 'продавца-консультанта' }, source: 'soliq', title: { uz: 'Lavozim', ru: 'Должность' } },
  startDate: { value: same('01.03.2024'), source: 'soliq', title: { uz: 'Ishga kirgan sana', ru: 'Дата приёма' } },
}

const d2 = (n: number) => String(n).padStart(2, '0')
const fullDate = (iso: string) => {
  const d = new Date(iso)
  return `${d2(d.getDate())}.${d2(d.getMonth() + 1)}.${d.getFullYear()}`
}

/** Values for [key|label] blanks: stored profile first, then fields derived from the case */
export function fillValues(profile: Record<string, L>, route: Route, c: Case, lang: Lang): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(profile)) out[k] = v[lang]
  if (out.fio && out.address) out.fioAddress = `${out.fio}, ${out.address}`
  if (out.debtor) out.debtorFull = [out.debtor, profile.debtorAddress?.[lang], profile.debtorInfo?.[lang]].filter(Boolean).join(', ')
  if (out.child) out.childFull = [out.child, profile.childBirth?.[lang]].filter(Boolean).join(', ')
  const vars = computeVars(route, c)
  if (vars.monthly) out.amount = formatSum(vars.monthly, lang)
  const kids = Number(c.answers.children ?? 1)
  out.share = kids >= 3 ? '1/2' : kids === 2 ? '1/3' : '1/4'
  if (c.submittedAt) out.appliedAt = fullDate(c.submittedAt)
  return out
}
