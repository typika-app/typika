import { formatMoney, money, subtractMoney, type Money } from '../shop/money.ts'
import type { CartLine } from './cart-lines.ts'

export type CartView = {
  readonly lines: readonly CartLine[]
  readonly itemCount: number
  readonly total: Money
  readonly banner: string
}

export const FREE_SHIPPING_FROM = money(5000)

export const shippingBanner = (total: Money): string =>
  total.cents >= FREE_SHIPPING_FROM.cents
    ? 'Shipping is free'
    : `${formatMoney(subtractMoney(FREE_SHIPPING_FROM, total))} away from free shipping`
