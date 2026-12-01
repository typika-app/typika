import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { CardProcessor } from '../../infrastructure/card-processor.ts'
import { PaymentDeclinedError } from '../domain/order.ts'
import { PaymentGateway } from '../ports.ts'

export const CardPaymentGateway = (cards: CardProcessor) =>
  Layer.succeed(PaymentGateway, {
    charge: (amount, cardToken) =>
      Effect.suspend(() => {
        const charge = cards.charge(cardToken, amount.cents)
        return charge.approved
          ? Effect.succeed(charge.chargeId)
          : Effect.fail(new PaymentDeclinedError({ message: charge.reason }))
      }),
    refund: (paymentId) => Effect.sync(() => cards.refund(paymentId)),
  })
