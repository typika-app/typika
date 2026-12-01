import { money } from '../src/shop/money.ts'
import type { Customer, Order } from '../src/shop/order.ts'

export const ada: Customer = { name: 'Ada', email: 'ada@example.com', tier: 'regular' }

export const grace: Customer = { name: 'Grace', email: 'grace@example.com', tier: 'member' }

export const orderOf = (customer: Customer, sku: string, quantity: number, country = 'FR'): Order => ({
  customer,
  country,
  lines: [{ sku, unitPrice: money(1000), quantity }],
})
