import type { Param } from './types'

type Answers = Record<string, string | number | boolean>
type Params = Record<string, Param>

const p = (params: Params, key: string): number => {
  const v = params[key]
  if (!v) throw new Error(`Route param "${key}" is missing`)
  return v.value
}

export function alimonyShare(children: number): number {
  if (children <= 1) return 1 / 4
  if (children === 2) return 1 / 3
  return 1 / 2
}

/** Sum per month by Family Code art. 99 and 140 */
export function alimonyMonthly(answers: Answers, params: Params): number {
  if (typeof answers.monthlyAmount === 'number' && answers.monthlyAmount > 0) {
    return answers.monthlyAmount
  }
  const children = Number(answers.children ?? 1)
  const share = alimonyShare(children)
  const minimum = children * p(params, 'minSharePerChild') * p(params, 'minimumWage')
  if (answers.incomeType === 'official' && typeof answers.income === 'number') {
    return Math.max(answers.income * share, minimum)
  }
  return Math.max(p(params, 'averageWage') * share, minimum)
}

/** Penalty by Family Code art. 142: share of unpaid sum for each day of delay, counted per monthly payment */
export function alimonyPenalty(monthly: number, months: number, params: Params): number {
  const rate = p(params, 'penaltyPerDay')
  let total = 0
  for (let k = 1; k <= months; k++) {
    const daysLate = 30 * (k - 1) + 15
    total += monthly * rate * daysLate
  }
  return total
}

/** Compensation for delayed salary by Labour Code art. 333 */
export function salaryCompensation(amount: number, days: number, params: Params): number {
  const perDay = p(params, 'refinancingRate') * p(params, 'compensationShareOfRate')
  return amount * perDay * days
}

export const calculators: Record<string, (a: Answers, params: Params) => Record<string, number>> = {
  alimonyDebt(answers, params) {
    const monthly = alimonyMonthly(answers, params)
    const months = Number(answers.monthsUnpaid ?? 0)
    const debt = monthly * months
    const penalty = alimonyPenalty(monthly, months, params)
    return { monthly, debt, penalty, total: debt + penalty }
  },
  alimonyAmount(answers, params) {
    return { monthly: alimonyMonthly(answers, params) }
  },
  salaryDebt(answers, params) {
    const amount = Number(answers.salaryAmount ?? 0)
    const days = Number(answers.delayDays ?? 0)
    const compensation = salaryCompensation(amount, days, params)
    return { amount, compensation, total: amount + compensation }
  },
}
