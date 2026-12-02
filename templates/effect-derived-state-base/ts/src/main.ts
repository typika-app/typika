import { openCart } from './open-cart.ts'
import { formatMoney } from './shop/money.ts'

const cart = openCart()
cart.onChange(({ itemCount, total, banner }) => console.log(`${itemCount} items, ${formatMoney(total)}. ${banner}`))

cart.add('MUG-01')
cart.add('MUG-01')
cart.add('TEA-GREEN')
cart.setQuantity('TEA-GREEN', 3)
cart.add('KETTLE-01')
cart.remove('KETTLE-01')
