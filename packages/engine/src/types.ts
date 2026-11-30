export type Lang = 'uz' | 'ru'
export type L = { uz: string; ru: string }

export type NodeKind =
  | 'question'
  | 'number'
  | 'path'
  | 'action'
  | 'wait'
  | 'response'
  | 'escalation'
  | 'specialist'
  | 'done'

export interface Option {
  id: string
  label: L
  hint?: L
  to: string
  set?: Record<string, string | number | boolean>
  recommended?: boolean
  term?: L
}

export interface AutoTransition {
  when: Record<string, string | number | boolean>
  to: string
}

export interface Deadline {
  days: number
  unit: 'calendar' | 'working'
  label: L
  legalBasisId: string
}

export interface RouteNode {
  id: string
  kind: NodeKind
  station: string
  title: L
  body?: L
  options?: Option[]
  field?: string
  unit?: L
  min?: number
  max?: number
  next?: string
  auto?: AutoTransition[]
  authority?: string
  documentId?: string
  deadline?: Deadline
  legalBasisIds?: string[]
  calc?: string
  specialistKind?: 'mediator' | 'lawyer'
  steps?: L[]
}

export interface Station {
  id: string
  title: L
}

export interface Entry {
  id: string
  title: L
  hint: L
  start: string
}

export interface Param {
  value: number
  title: L
  legalBasisId: string
  source?: { title: string; url: string }
}

export interface Authority {
  name: L
  howToSubmit: L
  onlineUrl?: string
}

export interface DocumentTemplate {
  title: L
  addressee: L
  body: L
  attachments?: L[]
}

export interface LegalBasis {
  act: L
  article: string
  lexUrl: string
  checkedAt: string
}

/**
 * Court and limitation term of a case: counted from an event of the case, from an answer
 * (e.g. months unpaid) or from another term, shown in the cabinet calendar.
 */
export interface CourtTerm {
  id: string
  label: L
  explain: L
  legalBasisId: string
  anchor: {
    // first event of this type (optionally at this node) starts the count
    event?: CaseEventType
    nodeId?: string
    // or the date of another term
    term?: string
    // move the start back by an answered number, e.g. months of non-payment
    back?: { field: string; unit: 'day' | 'month' }
  }
  offset: { amount: number; unit: 'day' | 'workday' | 'month' | 'year' }
  // the term stops mattering once the case reaches one of these steps
  hideAfter?: string[]
  // applies only if something happens (e.g. the debtor objects)
  conditional?: boolean
}

export interface Route {
  id: string
  version: string
  color: string
  title: L
  tagline: L
  reviewedBy: string | null
  reviewedAt: string | null
  stations: Station[]
  entries: Entry[]
  params: Record<string, Param>
  authorities: Record<string, Authority>
  documents: Record<string, DocumentTemplate>
  legalBasis: Record<string, LegalBasis>
  courtTerms?: CourtTerm[]
  nodes: RouteNode[]
}

export type CaseEventType =
  | 'started'
  | 'answered'
  | 'documentIssued'
  | 'submitted'
  | 'responseReceived'
  | 'nonPerformance'
  | 'escalated'
  | 'handedOff'
  | 'timeSkipped'

export interface CaseEvent {
  at: string
  type: CaseEventType
  nodeId: string
  label: L
}

export interface Case {
  id: string
  routeId: string
  routeVersion: string
  answers: Record<string, string | number | boolean>
  currentNodeId: string
  trail: string[]
  events: CaseEvent[]
  clock: string
  submittedAt?: string
}
