import * as Effect from 'effect/Effect'

import type { Stock } from '../catalogue/stock.ts'
import type { PaymentGateway } from '../payment/payment-gateway.ts'
import { totalOf, type Order } from '../shop/order.ts'
import type { OutOfStockError, PaymentDeclinedError } from './checkout-errors.ts'

export type OrderId = string

// #region tour:error-channel
export type Checkout = {
  readonly placeOrder: (order: Order) => Effect.Effect<OrderId, OutOfStockError | PaymentDeclinedError>
}

export const makeCheckout = (stock: Stock, payments: PaymentGateway): Checkout => {
  let placed = 0
  return {
    placeOrder: (order) =>
      Effect.gen(function* () {
        yield* stock.ensureAvailable(order.lines)
        yield* payments.charge(order.customer, totalOf(order))
        stock.take(order.lines)
        placed += 1
        return `order-${placed}`
      }),
  }
}
// #endregion
