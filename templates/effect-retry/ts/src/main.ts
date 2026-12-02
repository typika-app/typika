import * as Effect from 'effect/Effect'

import { openShop } from './open-shop.ts'
import { type Outcome, ScriptedGateway } from './payment/scripted-gateway.ts'
import { money } from './shop/money.ts'
import type { Order } from './shop/order.ts'

const order: Order = {
  customer: { name: 'Ada', email: 'ada@example.com' },
  lines: [{ sku: 'MUG-01', unitPrice: money(1200), quantity: 2 }],
}

const scripts: readonly (readonly Outcome[])[] = [
  ['unavailable', 'unavailable', 'ok'],
  ['hangs', 'unavailable', 'unavailable', 'unavailable'],
]

for (const script of scripts) {
  const gateway = new ScriptedGateway(script)
  const started = Date.now()
  const { status, body } = await Effect.runPromise(openShop(gateway).checkout(order))
  console.log(`${status} ${body}, after ${gateway.attempts.length} attempts and ${Date.now() - started} ms`)
}
