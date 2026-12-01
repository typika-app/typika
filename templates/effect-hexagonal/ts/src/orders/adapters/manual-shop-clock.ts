import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { ManualClock } from '../../infrastructure/manual-clock.ts'
import { ShopClock } from '../ports.ts'

export const ManualShopClock = (clock: ManualClock) => Layer.succeed(ShopClock, { now: Effect.sync(() => clock.now()) })
