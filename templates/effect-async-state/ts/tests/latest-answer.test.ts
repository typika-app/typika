import { describe, expect, it } from 'vitest'
import { openOrderStatus } from '../src/open-order-status.ts'
import { OrderStage } from '../src/order/order.ts'
import { controlledShopApi, ORDER_ID, orderAt } from './controlled-shop-api.ts'

describe('order status refreshes', () => {
  it('keeps the latest answer when an older one arrives late', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PLACED) })

    status.refresh()
    status.refresh()
    await shop.answer(2, { status: 200, order: orderAt(OrderStage.SHIPPED) })
    await shop.answer(1, { status: 200, order: orderAt(OrderStage.PACKED) })

    expect(status.view()).toMatchObject({ _tag: 'Shown', order: orderAt(OrderStage.SHIPPED) })
  })

  it('shows the failure of a refresh instead of the order it replaces', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PLACED) })

    status.refresh()
    await shop.answer(1, { status: 503 })

    expect(status.view()).toEqual({ _tag: 'Failed', message: 'The shop is not answering. Try again in a moment.' })
  })
})
