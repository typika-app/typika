import { openShop } from './open-shop.ts'

const { http } = openShop()

const call = async (method: 'GET' | 'POST', path: string, body?: unknown) => {
  const response = await http.handle({ method, path, body })
  console.log(`${method} ${path} -> ${response.status} ${JSON.stringify(response.body)}`)
}

await call('POST', '/orders', {
  customer: { name: 'Ada', email: 'ada@example.com' },
  lines: [
    { sku: 'MUG-01', unitPriceCents: 1200, quantity: 2 },
    { sku: 'TEA-GREEN', unitPriceCents: 850, quantity: 1 },
  ],
})
await call('POST', '/orders/order-1/pay', { cardToken: 'tok_visa' })
await call('POST', '/orders/order-1/ship')
await call('POST', '/orders', {
  customer: { name: 'Ada', email: 'ada@example.com' },
  lines: [{ sku: 'KETTLE-01', unitPriceCents: 5990, quantity: 1 }],
})
await call('POST', '/orders/order-2/cancel', { reason: 'ordered twice' })
await call('GET', '/customers/ada@example.com/orders')
