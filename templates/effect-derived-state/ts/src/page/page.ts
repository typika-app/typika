import { openCart } from '../open-cart.ts'
import { renderCart } from './render-cart.ts'

const root = document.querySelector<HTMLElement>('#shop')
if (root === null) throw new Error('index.html has no #shop element')

const cart = openCart()

root.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLElement>('button[data-action]') : null
  if (button === null) return
  const { action, sku = '', quantity = '0' } = button.dataset
  if (action === 'add') cart.add(sku)
  if (action === 'set') cart.setQuantity(sku, Number(quantity))
  if (action === 'remove') cart.remove(sku)
})

cart.onChange((view) => renderCart(root, view))
renderCart(root, cart.view())
