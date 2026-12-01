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

  readonly charge = (email: string, amount: Money): Promise<void> => {
    this.attempts.push(Date.now())
    switch (this.#outcomes.shift() ?? 'ok') {
      case 'hangs':
        return new Promise(() => {})
      case 'unavailable':
        return Promise.reject(new GatewayUnavailableError('The provider answered 503'))
      case 'declined':
        return Promise.reject(new PaymentDeclinedError(`The card of ${email} was declined`))
      case 'ok':
        this.charges.push({ email, amount })
        return Promise.resolve()
    }
  }
}
