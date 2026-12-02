import { money, type Money } from '../shop/money.ts'

const PERCENT_OFF: Readonly<Record<string, number>> = { WELCOME10: 10 }

export const discounted = (total: Money, code: string | undefined): Money => {
  const percent = code === undefined ? 0 : (PERCENT_OFF[code] ?? 0)
  return money(Math.round((total.cents * (100 - percent)) / 100))
}
