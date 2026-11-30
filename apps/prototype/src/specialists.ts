import type { L } from '@huquqim/engine'

// Prototype catalogue: every card is a sample profile and is labelled as such in the UI.
export interface Specialist {
  id: string
  kind: 'mediator' | 'lawyer'
  title: L
  focus: L
  regions: string[]
  languages: ('uz' | 'ru' | 'kaa')[]
  source: 'registry' | 'partner'
}

export const specialists: Specialist[] = [
  { id: 'm1', kind: 'mediator', title: { uz: 'Oilaviy mediator', ru: 'Семейный медиатор' }, focus: { uz: 'Aliment va bola bilan uchrashuvlar', ru: 'Алименты и порядок общения с ребёнком' }, regions: ['Toshkent'], languages: ['uz', 'ru'], source: 'registry' },
  { id: 'm2', kind: 'mediator', title: { uz: 'Oilaviy mediator', ru: 'Семейный медиатор' }, focus: { uz: 'Ajrimdan keyingi kelishuvlar', ru: 'Соглашения после развода' }, regions: ['Samarqand'], languages: ['uz'], source: 'registry' },
  { id: 'm3', kind: 'mediator', title: { uz: 'Mediator', ru: 'Медиатор' }, focus: { uz: 'Oilaviy va mehnat nizolari', ru: 'Семейные и трудовые споры' }, regions: ['Nukus', 'Xorazm'], languages: ['uz', 'ru', 'kaa'], source: 'registry' },
  { id: 'l1', kind: 'lawyer', title: { uz: 'Advokat, oila huquqi', ru: 'Адвокат по семейному праву' }, focus: { uz: 'Ijro jarayoni, chet eldagi qarzdor', ru: 'Исполнительное производство, должник за границей' }, regions: ['Toshkent'], languages: ['uz', 'ru'], source: 'partner' },
  { id: 'l2', kind: 'lawyer', title: { uz: 'Yurist, mehnat huquqi', ru: 'Юрист по трудовому праву' }, focus: { uz: 'Ish haqi, boʻshatish, mehnat inspeksiyasi', ru: 'Зарплата, увольнение, инспекция труда' }, regions: ['Toshkent', 'Fargʻona'], languages: ['uz', 'ru'], source: 'partner' },
  { id: 'l3', kind: 'lawyer', title: { uz: 'Advokat', ru: 'Адвокат' }, focus: { uz: 'Otalikni belgilash, daʼvo arizalari', ru: 'Установление отцовства, иски' }, regions: ['Andijon', 'Namangan'], languages: ['uz'], source: 'partner' },
]
