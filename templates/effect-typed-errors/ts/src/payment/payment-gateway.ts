import * as Effect from 'effect/Effect'

import { PaymentDeclinedError } from '../checkout/checkout-errors.ts'
import type { Money } from '../shop/money.ts'
import type { Customer } from '../shop/order.ts'

export type Charge = {
  readonly email: string
  readonly amount: Money
}

export class PaymentGateway {
  readonly charges: Charge[] = []
  private readonly declinedCards = new Set<string>()

  declineCardOf(email: string): void {
    this.declinedCards.add(email)
  }

  charge(customer: Customer, amount: Money): Effect.Effect<void, PaymentDeclinedError> {
    if (this.declinedCards.has(customer.email)) return Effect.fail(new PaymentDeclinedError({ email: customer.email }))
    return Effect.sync(() => {
      this.charges.push({ email: customer.email, amount })
    })
  }
}
