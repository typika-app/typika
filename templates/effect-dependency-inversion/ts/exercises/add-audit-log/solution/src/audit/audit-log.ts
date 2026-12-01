import * as Context from 'effect/Context'
import type * as Effect from 'effect/Effect'

export class AuditLog extends Context.Service<
  AuditLog,
  {
    readonly record: (event: string) => Effect.Effect<void>
  }
>()('AuditLog') {}
