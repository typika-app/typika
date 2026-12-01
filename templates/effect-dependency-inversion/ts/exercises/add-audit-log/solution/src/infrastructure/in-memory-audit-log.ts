import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { AuditLog } from '../audit/audit-log.ts'
import { ShopClock } from '../audit/shop-clock.ts'

export type AuditEntry = {
  readonly at: string
  readonly event: string
}

export class InMemoryAuditLog {
  readonly entries: AuditEntry[] = []
}

export const inMemoryAuditLogLayer = (log: InMemoryAuditLog) =>
  Layer.effect(
    AuditLog,
    Effect.gen(function* () {
      const clock = yield* ShopClock
      return {
        record: (event) =>
          Effect.map(clock.now, (at) => {
            log.entries.push({ at: at.toISOString(), event })
          }),
      }
    })
  )
