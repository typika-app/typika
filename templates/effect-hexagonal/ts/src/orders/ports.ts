import * as Context from 'effect/Context'
import type * as Effect from 'effect/Effect'

import type { Money } from '../shop/money.ts'
import type { Order, OrderId, OrderStatus, PaymentDeclinedError, UnsavedOrder } from './domain/order.ts'

export type CustomerHistory = {
  readonly orderCount: number
  readonly totalSpent: Money
  readonly lastStatus: OrderStatus | null
}

export type OrderNotification =
  | { readonly kind: 'order-confirmed' | 'order-shipped'; readonly order: Order }
  | { readonly kind: 'order-cancelled'; readonly order: Order; readonly reason: string }

export type OrderEvent = {
  readonly type: 'OrderPlaced' | 'OrderPaid' | 'OrderShipped' | 'OrderDelivered' | 'OrderCancelled'
  readonly order: Order
}

// #region tour:ports
export class OrderRepository extends Context.Service<
  OrderRepository,
  {
    readonly add: (order: UnsavedOrder) => Effect.Effect<Order>
    readonly update: (order: Order) => Effect.Effect<void>
    readonly find: (id: OrderId) => Effect.Effect<Order | undefined>
    readonly findByCustomer: (email: string) => Effect.Effect<readonly Order[]>
  }
>()('OrderRepository') {}

export class PaymentGateway extends Context.Service<
  PaymentGateway,
  {
    readonly charge: (amount: Money, cardToken: string) => Effect.Effect<string, PaymentDeclinedError>
    readonly refund: (paymentId: string) => Effect.Effect<void>
  }
>()('PaymentGateway') {}

export class Notifier extends Context.Service<
  Notifier,
  { readonly notify: (notification: OrderNotification) => Effect.Effect<void> }
>()('Notifier') {}

export class OrderEventPublisher extends Context.Service<
  OrderEventPublisher,
  { readonly publish: (event: OrderEvent) => Effect.Effect<void> }
>()('OrderEventPublisher') {}

export class ShopClock extends Context.Service<ShopClock, { readonly now: Effect.Effect<Date> }>()('ShopClock') {}
// #endregion
