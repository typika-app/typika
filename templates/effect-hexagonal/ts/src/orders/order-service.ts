import * as Effect from 'effect/Effect'

import { addMoney, ZERO } from '../shop/money.ts'
import {
  cancel,
  createOrder,
  deliver,
  ensurePayable,
  markPaid,
  OrderNotFoundError,
  ship,
  statusOf,
  type OrderId,
  type OrderRequest,
} from './domain/order.ts'
import { Notifier, OrderEventPublisher, OrderRepository, PaymentGateway, ShopClock, type CustomerHistory } from './ports.ts'

export const findOrder = (id: OrderId) =>
  Effect.gen(function* () {
    const order = yield* (yield* OrderRepository).find(id)
    if (order === undefined) return yield* new OrderNotFoundError({ message: `Order ${id} not found` })
    return order
  })

export const placeOrder = (request: OrderRequest) =>
  Effect.gen(function* () {
    const orders = yield* OrderRepository
    const now = yield* (yield* ShopClock).now
    const order = yield* orders.add(yield* createOrder(request, now))
    yield* (yield* OrderEventPublisher).publish({ type: 'OrderPlaced', order })
    yield* (yield* Notifier).notify({ kind: 'order-confirmed', order })
    return order
  })

export const payOrder = (id: OrderId, cardToken: string) =>
  Effect.gen(function* () {
    const order = yield* findOrder(id)
    yield* ensurePayable(order)
    const paymentId = yield* (yield* PaymentGateway).charge(order.total, cardToken)

    const paid = markPaid(order, paymentId)
    yield* (yield* OrderRepository).update(paid)
    yield* (yield* OrderEventPublisher).publish({ type: 'OrderPaid', order: paid })
    return paid
  })

export const shipOrder = (id: OrderId) =>
  Effect.gen(function* () {
    const shipped = yield* ship(yield* findOrder(id))
    yield* (yield* OrderRepository).update(shipped)
    yield* (yield* OrderEventPublisher).publish({ type: 'OrderShipped', order: shipped })
    yield* (yield* Notifier).notify({ kind: 'order-shipped', order: shipped })
    return shipped
  })

export const deliverOrder = (id: OrderId) =>
  Effect.gen(function* () {
    const now = yield* (yield* ShopClock).now
    const delivered = yield* deliver(yield* findOrder(id), now)
    yield* (yield* OrderRepository).update(delivered)
    yield* (yield* OrderEventPublisher).publish({ type: 'OrderDelivered', order: delivered })
    return delivered
  })

export const cancelOrder = (id: OrderId, reason: string) =>
  Effect.gen(function* () {
    const cancelled = yield* cancel(yield* findOrder(id))
    if (cancelled.chargeId !== null) yield* (yield* PaymentGateway).refund(cancelled.chargeId)
    yield* (yield* OrderRepository).update(cancelled)
    yield* (yield* OrderEventPublisher).publish({ type: 'OrderCancelled', order: cancelled })
    yield* (yield* Notifier).notify({ kind: 'order-cancelled', order: cancelled, reason })
    return cancelled
  })

export const customerHistory = (email: string) =>
  Effect.gen(function* () {
    const orders = yield* (yield* OrderRepository).findByCustomer(email)
    const last = orders.at(-1)
    const history: CustomerHistory = {
      orderCount: orders.length,
      totalSpent: orders.filter((order) => !order.isCancelled).reduce((sum, order) => addMoney(sum, order.total), ZERO),
      lastStatus: last === undefined ? null : statusOf(last),
    }
    return history
  })
