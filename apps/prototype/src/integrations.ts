import type { L } from '@huquqim/engine'

// Planned integrations with state systems. In the prototype sending is simulated on screen;
// nothing leaves the browser.
export interface Integration {
  system: string
  what: L
}

export const byAuthority: Record<string, Integration> = {
  'bpi-district': { system: 'MIB.UZ', what: { uz: 'Majburiy ijro byurosi', ru: 'Бюро принудительного исполнения' } },
  'bpi-higher': { system: 'MIB.UZ', what: { uz: 'Majburiy ijro byurosi', ru: 'Бюро принудительного исполнения' } },
  'court-civil': { system: 'cabinet.sud.uz', what: { uz: 'Sud', ru: 'Суд' } },
  'labor-inspection': { system: 'Virtual qabulxona', what: { uz: 'Mehnat inspeksiyasi', ru: 'Инспекция труда' } },
}

export const hub: { id: string; name: string; does: L }[] = [
  { id: 'oneid', name: 'OneID', does: { uz: 'Shaxsiy maʼlumotlar bilan hujjatni toʻldirish', ru: 'Заполнение документа личными данными' } },
  { id: 'mib', name: 'MIB.UZ', does: { uz: 'Ijro ishi, qarz, ijrochi, arizani yuborish', ru: 'Производство, долг, исполнитель, подача заявления' } },
  { id: 'sud', name: 'cabinet.sud.uz', does: { uz: 'Sudga ariza va ish holati', ru: 'Заявление в суд и статус дела' } },
  { id: 'mygov', name: 'my.gov.uz', does: { uz: 'Davlat xizmatlari va javoblar', ru: 'Госуслуги и ответы органов' } },
  { id: 'mehnat', name: 'Mehnat inspeksiyasi', does: { uz: 'Ish haqi boʻyicha murojaat', ru: 'Обращение по зарплате' } },
  { id: 'eimzo', name: 'E-IMZO', does: { uz: 'Hujjatni elektron imzolash', ru: 'Электронная подпись документа' } },
  { id: 'adliya', name: 'Adliya reestri', does: { uz: 'Mediatorlar va advokatlar', ru: 'Медиаторы и адвокаты' } },
  { id: 'fond', name: 'Aliment jamgʻarmasi', does: { uz: 'Jamgʻarmadan toʻlov holati', ru: 'Статус выплаты из фонда' } },
]
