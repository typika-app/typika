import { openShop } from './open-shop.ts'
import { money } from './shop/money.ts'
import type { Customer, Order } from './shop/order.ts'

const ada: Customer = { name: 'Ada', email: 'ada@example.com', tier: 'regular' }
const grace: Customer = { name: 'Grace', email: 'grace@example.com', tier: 'member' }

const shop = openShop()
shop.payments.declineCardOf(grace.email)

const orders: readonly Order[] = [
  { customer: ada, country: 'FR', lines: [{ sku: 'MUG-01', unitPrice: money(1200), quantity: 2 }] },
  { customer: ada, country: 'FR', lines: [{ sku: 'KETTLE-01', unitPrice: money(5990), quantity: 2 }] },
  { customer: grace, country: 'BE', lines: [{ sku: 'TEA-GREEN', unitPrice: money(850), quantity: 1 }] },
]

for (const order of orders) {
  const { status, body } = shop.checkout(order)
  console.log(`${order.customer.name}: ${status} ${body}`)
}
