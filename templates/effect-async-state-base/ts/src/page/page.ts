import { openOrderStatus } from '../open-order-status.ts'
import { simulatedShopApi } from '../shop-api/simulated-shop-api.ts'
import { renderOrderStatus } from './render-order-status.ts'

const ORDER_ID = 'order-42'

const root = document.querySelector<HTMLElement>('#order')
if (root === null) throw new Error('index.html has no #order element')

const status = openOrderStatus(simulatedShopApi(), ORDER_ID)

root.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('button[data-action="refresh"]') !== null)
    status.refresh()
})

status.onChange((view) => renderOrderStatus(root, ORDER_ID, view))
renderOrderStatus(root, ORDER_ID, status.view())
