import * as Data from 'effect/Data'

import type { Sku } from '../shop/order.ts'

export class OutOfStockError extends Data.TaggedError('OutOfStockError')<{
  readonly sku: Sku
}> {}

export class PaymentDeclinedError extends Data.TaggedError('PaymentDeclinedError')<{
  readonly email: string
}> {}

export class UnshippableAddressError extends Data.TaggedError('UnshippableAddressError')<{
  readonly country: string
}> {}
