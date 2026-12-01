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

  charge(customer: Customer, amount: Money): void {
    if (this.declinedCards.has(customer.email)) throw new PaymentDeclinedError(customer.email)
    this.charges.push({ email: customer.email, amount })
  }
}
