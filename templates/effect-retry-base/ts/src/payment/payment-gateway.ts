import type { Money } from '../shop/money.ts'

export class PaymentDeclinedError extends Error {}

export class GatewayUnavailableError extends Error {}

export type PaymentGateway = {
  readonly charge: (email: string, amount: Money) => Promise<void>
}
