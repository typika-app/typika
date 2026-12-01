import * as Context from 'effect/Context'
import type * as Effect from 'effect/Effect'

import type { Order } from '../shop/order.ts'

export type OrderId = string

export class OrderRepository extends Context.Service<
  OrderRepository,
  {
    readonly add: (order: Order) => Effect.Effect<OrderId>
    readonly find: (id: OrderId) => Effect.Effect<Order | undefined>
  }
>()('OrderRepository') {}
