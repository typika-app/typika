import type { Sku } from '../shop/order.ts'

export class OutOfStockError extends Error {
  readonly sku: Sku

  constructor(sku: Sku) {
    super(`${sku} is out of stock`)
    this.sku = sku
  }
}

export class PaymentDeclinedError extends Error {
  readonly email: string

  constructor(email: string) {
    super(`The card of ${email} was declined`)
    this.email = email
  }
}
