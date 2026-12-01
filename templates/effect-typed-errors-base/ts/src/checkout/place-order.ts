import type { Stock } from '../catalogue/stock.ts'
import type { PaymentGateway } from '../payment/payment-gateway.ts'
import { totalOf, type Order } from '../shop/order.ts'

export type OrderId = string

export type Checkout = {
  readonly placeOrder: (order: Order) => OrderId
}

export const makeCheckout = (stock: Stock, payments: PaymentGateway): Checkout => {
  let placed = 0
  return {
    placeOrder: (order) => {
      stock.ensureAvailable(order.lines)
      payments.charge(order.customer, totalOf(order))
      stock.take(order.lines)
      placed += 1
      return `order-${placed}`
    },
  }
}
