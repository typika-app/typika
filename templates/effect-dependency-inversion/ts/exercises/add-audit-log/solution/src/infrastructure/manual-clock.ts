import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { ShopClock } from '../audit/shop-clock.ts'

export class ManualClock {
  private current = new Date(0)

  setNow(date: Date): void {
    this.current = date
  }

  now(): Date {
    return this.current
  }
}

export const manualClockLayer = (clock: ManualClock) => Layer.succeed(ShopClock, { now: Effect.sync(() => clock.now()) })
