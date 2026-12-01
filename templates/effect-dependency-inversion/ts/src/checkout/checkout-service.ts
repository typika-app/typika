import * as Effect from 'effect/Effect'

import { formatMoney } from '../shop/money.ts'
import { totalOf, type Order } from '../shop/order.ts'
import { Notifier } from './notifier.ts'
import { OrderRepository, type OrderId } from './order-repository.ts'

// #region tour:requirements
export const placeOrder = (order: Order): Effect.Effect<OrderId, never, OrderRepository | Notifier> =>
  Effect.gen(function* () {
    const orders = yield* OrderRepository
    const notifier = yield* Notifier
    const orderId = yield* orders.add(order)
    yield* notifier.notify(order.customer.email, `Order ${orderId} confirmed: ${formatMoney(totalOf(order))}`)
    return orderId
  })

export const findOrder = (orderId: OrderId): Effect.Effect<Order | undefined, never, OrderRepository> =>
  Effect.gen(function* () {
    const orders = yield* OrderRepository
    return yield* orders.find(orderId)
  })
// #endregion
