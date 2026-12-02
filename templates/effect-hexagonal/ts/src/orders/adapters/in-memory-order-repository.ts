import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { InMemoryDatabase, OrderRow } from '../../infrastructure/in-memory-database.ts'
import { money } from '../../shop/money.ts'
import type { Order } from '../domain/order.ts'
import { OrderRepository } from '../ports.ts'

const toRow = ({ customer, lines, total, ...order }: Order): OrderRow => ({
  ...order,
  customerEmail: customer.email,
  customerName: customer.name,
  lines: lines.map(({ sku, unitPrice, quantity }) => ({ sku, unitPriceCents: unitPrice.cents, quantity })),
  totalCents: total.cents,
})

const toOrder = ({ customerEmail, customerName, lines, totalCents, ...row }: OrderRow): Order => ({
  ...row,
  customer: { name: customerName, email: customerEmail },
  lines: lines.map(({ sku, unitPriceCents, quantity }) => ({ sku, unitPrice: money(unitPriceCents), quantity })),
  total: money(totalCents),
})

export const InMemoryOrderRepository = (db: InMemoryDatabase) =>
  Layer.succeed(OrderRepository, {
    add: (unsaved) =>
      Effect.sync(() => {
        const order = { ...unsaved, id: db.nextOrderId() }
        db.orders.set(order.id, toRow(order))
        return order
      }),
    update: (order) =>
      Effect.sync(() => {
        db.orders.set(order.id, toRow(order))
      }),
    find: (id) =>
      Effect.sync(() => {
        const row = db.orders.get(id)
        return row === undefined ? undefined : toOrder(row)
      }),
    findByCustomer: (email) =>
      Effect.sync(() => [...db.orders.values()].filter((row) => row.customerEmail === email).map(toOrder)),
  })
