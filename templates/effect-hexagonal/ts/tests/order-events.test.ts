import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { ada, orderOf, placeOrder, post } from './shop-fixture.ts'

describe('order events', () => {
  it('publishes OrderPlaced with the order total', async () => {
    const shop = openShop()

    await placeOrder(shop, orderOf(ada, 3250))

    expect(shop.broker.published).toEqual([
      { topic: 'OrderPlaced', payload: { orderId: 'order-1', customerEmail: 'ada@example.com', totalCents: 3250 } },
    ])
  })

  it('publishes an event for each step of the order', async () => {
    const shop = openShop()
    const delivered = await placeOrder(shop, orderOf(ada, 3250))
    await post(shop, `/orders/${delivered}/pay`, { cardToken: 'tok_visa' })
    await post(shop, `/orders/${delivered}/ship`)
    await post(shop, `/orders/${delivered}/deliver`)
    const cancelled = await placeOrder(shop, orderOf(ada, 1000))
    await post(shop, `/orders/${cancelled}/cancel`, { reason: 'ordered twice' })

    expect(shop.broker.published.map((message) => message.topic)).toEqual([
      'OrderPlaced',
      'OrderPaid',
      'OrderShipped',
      'OrderDelivered',
      'OrderPlaced',
      'OrderCancelled',
    ])
  })
})
