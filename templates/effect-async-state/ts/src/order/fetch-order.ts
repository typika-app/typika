import * as Effect from 'effect/Effect'

import type { ApiAnswer, ShopApi } from '../shop-api/shop-api.ts'
import type { Order } from './order.ts'
import { OrderNotFoundError, ShopUnavailableError } from './order-errors.ts'

const orderOf = (orderId: string, answer: ApiAnswer): Effect.Effect<Order, OrderNotFoundError | ShopUnavailableError> => {
  if (answer.status === 200) return Effect.succeed(answer.order)
  if (answer.status === 404) return Effect.fail(new OrderNotFoundError({ orderId }))
  return Effect.fail(new ShopUnavailableError())
}

export const fetchOrder = (api: ShopApi, orderId: string) =>
  Effect.tryPromise({ try: () => api.getOrder(orderId), catch: () => new ShopUnavailableError() }).pipe(
    Effect.flatMap((answer) => orderOf(orderId, answer))
  )
