import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { ScriptedGateway } from '../src/payment/scripted-gateway.ts'
import { order } from './order-fixture.ts'
import { runWithTestClock } from './run-with-test-clock.ts'

describe('retrying only what can pass next time', () => {
  it('never retries a declined card', async () => {
    const gateway = new ScriptedGateway(['declined', 'ok'])

    const response = await runWithTestClock(openShop(gateway).checkout(order))

    expect(response).toEqual({ status: 402, body: 'Your card was declined' })
    expect(gateway.attempts).toEqual([0])
    expect(gateway.charges).toEqual([])
  })

  it('still retries when the provider is unavailable', async () => {
    const gateway = new ScriptedGateway(['unavailable', 'ok'])

    const response = await runWithTestClock(openShop(gateway).checkout(order))

    expect(response.status).toBe(201)
    expect(gateway.attempts).toEqual([0, 100])
  })
})
