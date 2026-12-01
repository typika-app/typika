import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import { describe, expect, it } from 'vitest'
import { InMemoryDatabase } from '../src/infrastructure/in-memory-database.ts'
import { InMemoryOrderRepository } from '../src/orders/adapters/in-memory-order-repository.ts'
import { OrderConflictError } from '../src/orders/domain/order.ts'
import { placeOrder, shipOrder } from '../src/orders/order-service.ts'
import {
  Notifier,
  OrderEventPublisher,
  PaymentGateway,
  ShopClock,
  type OrderNotification,
} from '../src/orders/ports.ts'
import { money } from '../src/shop/money.ts'
import { ada, orderOf } from './shop-fixture.ts'

const coreNotifying = (notifications: OrderNotification[]) =>
  Layer.mergeAll(
    InMemoryOrderRepository(new InMemoryDatabase()),
    Layer.succeed(PaymentGateway, { charge: () => Effect.succeed('pay-1'), refund: () => Effect.void }),
    Layer.succeed(Notifier, { notify: (notification) => Effect.sync(() => notifications.push(notification)) }),
    Layer.succeed(OrderEventPublisher, { publish: () => Effect.void }),
    Layer.succeed(ShopClock, { now: Effect.succeed(new Date('2026-10-01T09:00:00Z')) })
  )

describe('order use cases', () => {
  it('places an order without any HTTP request', () => {
    const notifications: OrderNotification[] = []

    const order = Effect.runSync(placeOrder(orderOf(ada, 3250)).pipe(Effect.provide(coreNotifying(notifications))))

    expect(order.total).toEqual(money(3250))
    expect(notifications).toEqual([{ kind: 'order-confirmed', order }])
  })

  it('refuses to ship an unpaid order with a domain error', () => {
    const error = Effect.runSync(
      Effect.gen(function* () {
        const order = yield* placeOrder(orderOf(ada, 3250))
        return yield* Effect.flip(shipOrder(order.id))
      }).pipe(Effect.provide(coreNotifying([])))
    )

    expect(error).toBeInstanceOf(OrderConflictError)
  })
})
