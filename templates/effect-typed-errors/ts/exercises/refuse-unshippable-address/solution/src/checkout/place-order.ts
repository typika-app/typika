import * as Effect from 'effect/Effect'

import type { Stock } from '../catalogue/stock.ts'
import type { PaymentGateway } from '../payment/payment-gateway.ts'
import { shipsTo } from '../shipping/shipping-zones.ts'
import { totalOf, type Order } from '../shop/order.ts'
import { UnshippableAddressError, type OutOfStockError, type PaymentDeclinedError } from './checkout-errors.ts'

export type OrderId = string

export type Checkout = {
  readonly placeOrder: (
    order: Order
  ) => Effect.Effect<OrderId, UnshippableAddressError | OutOfStockError | PaymentDeclinedError>
}

export const makeCheckout = (stock: Stock, payments: PaymentGateway): Checkout => {
  let placed = 0
  return {
    placeOrder: (order) =>
      Effect.gen(function* () {
        if (!shipsTo(order.country)) return yield* new UnshippableAddressError({ country: order.country })
        yield* stock.ensureAvailable(order.lines)
        yield* payments.charge(order.customer, totalOf(order))
        stock.take(order.lines)
        placed += 1
        return `order-${placed}`
      }),
  }
}
