import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { OrderRepository, type OrderId } from '../checkout/order-repository.ts'
import type { Order } from '../shop/order.ts'

// #region tour:layers
export const InMemoryOrderStore = Layer.sync(OrderRepository, () => {
  const orders = new Map<OrderId, Order>()
  return {
    add: (order) =>
      Effect.sync(() => {
        const id = `order-${orders.size + 1}`
        orders.set(id, order)
        return id
      }),
    find: (id) => Effect.sync(() => orders.get(id)),
  }
})
// #endregion
