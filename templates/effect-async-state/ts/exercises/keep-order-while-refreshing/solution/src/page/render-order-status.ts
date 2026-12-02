import type { OrderView } from '../order/order-view.ts'

const element = (tag: string, attributes: Readonly<Record<string, string>>, ...children: (Node | string)[]) => {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  node.append(...children)
  return node
}

const body = (view: OrderView) => {
  if (view._tag === 'Loading') return element('p', { class: 'loading' }, 'Loading the order…')
  if (view._tag === 'Failed') return element('p', { class: 'failed', role: 'alert' }, view.message)
  const { order, refreshing } = view
  const details = element(
    'dl',
    {},
    element('dt', {}, 'Stage'),
    element('dd', { class: `stage ${order.stage}` }, order.stage),
    element('dt', {}, 'Items'),
    element('dd', {}, String(order.itemCount))
  )
  return refreshing ? element('div', {}, details, element('p', { class: 'refreshing' }, 'Refreshing…')) : details
}

export const renderOrderStatus = (root: HTMLElement, orderId: string, view: OrderView): void => {
  root.replaceChildren(
    element('h2', {}, `Order ${orderId}`),
    body(view),
    element('button', { type: 'button', 'data-action': 'refresh' }, 'Refresh')
  )
}
