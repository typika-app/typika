import { describe, expect, it } from 'vitest'
import { openOrderStatus } from '../src/open-order-status.ts'
import { OrderStage } from '../src/order/order.ts'
import { controlledShopApi, ORDER_ID, orderAt, settle } from './controlled-shop-api.ts'

describe('refreshing', () => {
  it('keeps the last order on screen, marked as refreshing, while it refreshes', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PLACED) })

    status.refresh()
    await settle()

    expect(status.view()).toEqual({ _tag: 'Shown', order: orderAt(OrderStage.PLACED), refreshing: true })
  })

  it('drops the mark once the new order arrives', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PLACED) })

    status.refresh()
    await shop.answer(1, { status: 200, order: orderAt(OrderStage.PACKED) })

    expect(status.view()).toEqual({ _tag: 'Shown', order: orderAt(OrderStage.PACKED), refreshing: false })
  })

  it('shows a loading state, not a mark, before the first answer', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await settle()

    expect(status.view()).toEqual({ _tag: 'Loading' })
  })
})
