import * as Effect from 'effect/Effect'
import * as Schedule from 'effect/Schedule'

import { GatewayUnavailableError, type PaymentGateway } from '../payment/payment-gateway.ts'
import type { Money } from '../shop/money.ts'

// #region tour:timeout
const chargeOnce = (gateway: PaymentGateway, email: string, amount: Money) =>
  gateway.charge(email, amount).pipe(
    Effect.timeout('1 second'),
    Effect.catchTag('TimeoutError', () =>
      Effect.fail(new GatewayUnavailableError({ reason: 'No answer within 1 second' }))
    )
  )
// #endregion

// #region tour:schedule
export const chargeWithRetry = (gateway: PaymentGateway, email: string, amount: Money) =>
  chargeOnce(gateway, email, amount).pipe(
    Effect.retry({
      schedule: Schedule.exponential('100 millis'),
      times: 3,
      while: (error) => error._tag === 'GatewayUnavailableError',
    })
  )
// #endregion
