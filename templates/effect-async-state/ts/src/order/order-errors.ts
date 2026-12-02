import * as Data from 'effect/Data'

export class OrderNotFoundError extends Data.TaggedError('OrderNotFoundError')<{
  readonly orderId: string
}> {}

export class ShopUnavailableError extends Data.TaggedError('ShopUnavailableError')<{}> {}
