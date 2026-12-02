import * as Data from 'effect/Data'
import type * as Effect from 'effect/Effect'

import type { Money } from '../shop/money.ts'

export class PaymentDeclinedError extends Data.TaggedError('PaymentDeclinedError')<{ readonly email: string }> {}

export class GatewayUnavailableError extends Data.TaggedError('GatewayUnavailableError')<{ readonly reason: string }> {}

export type PaymentGateway = {
  readonly charge: (
    email: string,
    amount: Money
  ) => Effect.Effect<void, PaymentDeclinedError | GatewayUnavailableError>
}
