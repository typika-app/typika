import { openShop } from './open-shop.ts'

const requests = [
  '{"customer":{"name":"Ada","email":"ada@example.com","tier":"regular"},"lines":[{"sku":"MUG-01","unitPrice":"12.00","quantity":2}]}',
  '{"customer":{"name":"Grace","email":"grace.example.com","tier":"gold"},"lines":[{"sku":"TEA-GREEN","unitPrice":"8.5","quantity":0}]}',
]

const shop = openShop()
for (const request of requests) {
  const { status, body } = shop.postOrder(JSON.parse(request))
  console.log(status, JSON.stringify(body))
}
