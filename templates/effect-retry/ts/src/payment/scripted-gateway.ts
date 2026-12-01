import * as Clock from 'effect/Clock'
import * as Effect from 'effect/Effect'

import type { Money } from '../shop/money.ts'
import { GatewayUnavailableError, PaymentDeclinedError, type PaymentGateway } from './payment-gateway.ts'

export type Outcome = 'ok' | 'declined' | 'unavailable' | 'hangs'

export class ScriptedGateway implements PaymentGateway {
  readonly attempts: number[] = []
  readonly charges: { readonly email: string; readonly amount: Money }[] = []
  readonly #outcomes: Outcome[]

  constructor(outcomes: readonly Outcome[] = []) {
    this.#outcomes = [...outcomes]
  }

  readonly charge = (email: string, amount: Money) =>
    Effect.flatMap(Clock.currentTimeMillis, (now): Effect.Effect<void, PaymentDeclinedError | GatewayUnavailableError> => {
      this.attempts.push(now)
      switch (this.#outcomes.shift() ?? 'ok') {
        case 'hangs':
          return Effect.never
        case 'unavailable':
          return Effect.fail(new GatewayUnavailableError({ reason: 'The provider answered 503' }))
        case 'declined':
          return Effect.fail(new PaymentDeclinedError({ email }))
        case 'ok':
          return Effect.sync(() => {
            this.charges.push({ email, amount })
          })
      }
    })
}
