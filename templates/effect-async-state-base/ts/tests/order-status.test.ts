import { describe, expect, it } from 'vitest'
import { openOrderStatus } from '../src/open-order-status.ts'
import { OrderStage } from '../src/order/order.ts'
import type { OrderView } from '../src/order/order-view.ts'
import { controlledShopApi, ORDER_ID, orderAt, settle } from './controlled-shop-api.ts'

describe('order status', () => {
  it('shows a loading state until the shop answers', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await settle()

    expect(status.view()).toEqual({ _tag: 'Loading' })

    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PLACED) })

    expect(status.view()).toMatchObject({ _tag: 'Shown', order: orderAt(OrderStage.PLACED) })
  })

  it('shows the new stage after a refresh', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PLACED) })

    status.refresh()
    await shop.answer(1, { status: 200, order: orderAt(OrderStage.SHIPPED) })

    expect(status.view()).toMatchObject({ _tag: 'Shown', order: orderAt(OrderStage.SHIPPED) })
  })

  it('says when the order does not exist', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)

    await shop.answer(0, { status: 404 })

    expect(status.view()).toEqual({ _tag: 'Failed', message: 'Order order-42 was not found' })
  })

  it('says when the shop does not answer', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)

    await shop.answer(0, { status: 503 })

    expect(status.view()).toEqual({
      _tag: 'Failed',
      message: 'The shop is not answering. Try again in a moment.',
    })
  })

  it('sends the order to the page once it arrives', async () => {
    const shop = controlledShopApi()
    const status = openOrderStatus(shop.api, ORDER_ID)
    const views: OrderView[] = []
    status.onChange((view) => views.push(view))

    await shop.answer(0, { status: 200, order: orderAt(OrderStage.PACKED) })

    expect(views.at(-1)).toMatchObject({ _tag: 'Shown', order: orderAt(OrderStage.PACKED) })
  })
})
