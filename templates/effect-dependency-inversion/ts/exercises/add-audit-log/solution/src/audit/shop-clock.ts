import * as Context from 'effect/Context'
import type * as Effect from 'effect/Effect'

export class ShopClock extends Context.Service<
  ShopClock,
  {
    readonly now: Effect.Effect<Date>
  }
>()('ShopClock') {}
