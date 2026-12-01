import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { FakeBroker } from '../../infrastructure/fake-broker.ts'
import { OrderEventPublisher, type OrderEvent } from '../ports.ts'

const payloadOf = ({ type, order }: OrderEvent) => {
  switch (type) {
    case 'OrderPlaced':
      return { orderId: order.id, customerEmail: order.customer.email, totalCents: order.total.cents }
    case 'OrderPaid':
      return { orderId: order.id, totalCents: order.total.cents }
    case 'OrderShipped':
    case 'OrderDelivered':
    case 'OrderCancelled':
      return { orderId: order.id }
  }
}

export const BrokerEventPublisher = (broker: FakeBroker) =>
  Layer.succeed(OrderEventPublisher, {
    publish: (event) => Effect.sync(() => broker.publish(event.type, payloadOf(event))),
  })
