import * as Effect from 'effect/Effect'

import { formatMoney } from '../shop/money.ts'
import { totalOf } from '../shop/order.ts'
import type { OrderBook, OrderId } from './order-book.ts'
import { decodeOrderRequest, problemsOf } from './order-request.ts'

export type OrderResponse =
  | { readonly status: 201; readonly body: { readonly orderId: OrderId; readonly total: string } }
  | { readonly status: 400; readonly body: { readonly errors: readonly string[] } }

export const postOrder = (book: OrderBook, body: unknown): OrderResponse => {
  const response: Effect.Effect<OrderResponse> = decodeOrderRequest(body).pipe(
    Effect.map((order): OrderResponse => ({
      status: 201,
      body: { orderId: book.place(order), total: formatMoney(totalOf(order)) },
    })),
    Effect.catchTag('SchemaError', (error) =>
      Effect.succeed<OrderResponse>({ status: 400, body: { errors: problemsOf(error) } })
    )
  )
  return Effect.runSync(response)
}
