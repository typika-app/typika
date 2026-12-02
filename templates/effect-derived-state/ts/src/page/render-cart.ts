import type { CartView } from '../cart/cart-view.ts'
import { formatMoney, multiplyMoney } from '../shop/money.ts'
import { PRODUCTS } from '../shop/product.ts'

const element = (tag: string, attributes: Readonly<Record<string, string>>, ...children: (Node | string)[]) => {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  node.append(...children)
  return node
}

const button = (label: string, name: string, action: string, sku: string, quantity = 0) =>
  element(
    'button',
    { type: 'button', 'aria-label': name, 'data-action': action, 'data-sku': sku, 'data-quantity': String(quantity) },
    label
  )

const productList = () =>
  element(
    'ul',
    {},
    ...PRODUCTS.map((product) =>
      element(
        'li',
        {},
        element('span', {}, `${product.name} · ${formatMoney(product.price)}`),
        button('Add', `Add ${product.name}`, 'add', product.sku)
      )
    )
  )

const lineList = ({ lines }: CartView) =>
  lines.length === 0
    ? element('p', {}, 'Your cart is empty.')
    : element(
        'ul',
        {},
        ...lines.map(({ product, quantity }) =>
          element(
            'li',
            {},
            element(
              'span',
              {},
              `${product.name} × ${quantity} · ${formatMoney(multiplyMoney(product.price, quantity))}`
            ),
            button('−', `One ${product.name} less`, 'set', product.sku, quantity - 1),
            button('+', `One ${product.name} more`, 'set', product.sku, quantity + 1),
            button('Remove', `Remove ${product.name}`, 'remove', product.sku)
          )
        )
      )

export const renderCart = (root: HTMLElement, view: CartView): void => {
  root.replaceChildren(
    element('section', { 'aria-label': 'Products' }, element('h2', {}, 'Products'), productList()),
    element(
      'section',
      { 'aria-label': 'Cart' },
      element('h2', {}, `Cart · ${view.itemCount} items`),
      lineList(view),
      element('p', { class: 'total' }, `Total ${formatMoney(view.total)}`),
      element('p', { class: 'banner', role: 'status' }, view.banner)
    )
  )
}
