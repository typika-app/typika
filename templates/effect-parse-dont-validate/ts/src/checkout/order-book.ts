import type { Order } from '../shop/order.ts'

export type OrderId = string

export class OrderBook {
  readonly #orders = new Map<OrderId, Order>()

  place(order: Order): OrderId {
    const orderId = `order-${this.#orders.size + 1}`
    this.#orders.set(orderId, order)
    return orderId
  }

  find(orderId: OrderId): Order | undefined {
    return this.#orders.get(orderId)
  }
}
