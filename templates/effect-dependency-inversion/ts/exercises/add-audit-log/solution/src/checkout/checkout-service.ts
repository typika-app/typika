import * as Effect from 'effect/Effect'

import { AuditLog } from '../audit/audit-log.ts'
import { formatMoney } from '../shop/money.ts'
import { totalOf, type Order } from '../shop/order.ts'
import { Notifier } from './notifier.ts'
import { OrderRepository, type OrderId } from './order-repository.ts'

export const placeOrder = (order: Order): Effect.Effect<OrderId, never, OrderRepository | Notifier | AuditLog> =>
  Effect.gen(function* () {
    const orders = yield* OrderRepository
    const notifier = yield* Notifier
    const auditLog = yield* AuditLog
    const orderId = yield* orders.add(order)
    yield* notifier.notify(order.customer.email, `Order ${orderId} confirmed: ${formatMoney(totalOf(order))}`)
    yield* auditLog.record(`${orderId} placed`)
    return orderId
  })

export const findOrder = (orderId: OrderId): Effect.Effect<Order | undefined, never, OrderRepository> =>
  Effect.gen(function* () {
    const orders = yield* OrderRepository
    return yield* orders.find(orderId)
  })
