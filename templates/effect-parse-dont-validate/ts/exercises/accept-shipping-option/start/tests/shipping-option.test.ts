import { describe, expect, it } from 'vitest'
import type { OrderResponse } from '../src/checkout/order-endpoint.ts'
import { openShop } from '../src/open-shop.ts'
import { requestOf } from './request-fixture.ts'

const errorsOf = (response: OrderResponse) => (response.status === 400 ? response.body.errors.join('\n') : '')

describe('shipping option', () => {
  it('keeps the shipping option the customer chose', () => {
    const shop = openShop()

    const response = shop.postOrder(requestOf({ shipping: 'express' }))

    expect(response.status).toBe(201)
    expect(shop.orders.find('order-1')).toMatchObject({ shipping: 'express' })
  })

  it('refuses an order without a shipping option', () => {
    const response = openShop().postOrder(requestOf({ shipping: undefined }))

    expect(response.status).toBe(400)
    expect(errorsOf(response)).toMatch(/shipping/)
  })

  it('refuses an option the shop does not offer', () => {
    const response = openShop().postOrder(requestOf({ shipping: 'drone' }))

    expect(response.status).toBe(400)
    expect(errorsOf(response)).toMatch(/shipping/)
  })
})
