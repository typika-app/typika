import { money } from '../src/shop/money.ts'
import type { Order } from '../src/shop/order.ts'

export const order: Order = {
  customer: { name: 'Ada', email: 'ada@example.com' },
  lines: [{ sku: 'MUG-01', unitPrice: money(1200), quantity: 2 }],
}
