import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { ScriptedGateway } from '../src/payment/scripted-gateway.ts'
import { money } from '../src/shop/money.ts'
import { order } from './order-fixture.ts'
import { runWithTestClock } from './run-with-test-clock.ts'

describe('checkout', () => {
  it('confirms an order once the provider answers again, waiting 100 then 200 ms', async () => {
    const gateway = new ScriptedGateway(['unavailable', 'unavailable', 'ok'])

    const response = await runWithTestClock(openShop(gateway).checkout(order))

    expect(response).toEqual({ status: 201, body: 'Order confirmed' })
    expect(gateway.attempts).toEqual([0, 100, 300])
    expect(gateway.charges).toEqual([{ email: 'ada@example.com', amount: money(2400) }])
  })

  it('gives up after three retries with a 503', async () => {
    const gateway = new ScriptedGateway(['unavailable', 'unavailable', 'unavailable', 'unavailable'])

    const response = await runWithTestClock(openShop(gateway).checkout(order))

    expect(response).toEqual({ status: 503, body: 'Payment is unavailable, try again later' })
    expect(gateway.attempts).toEqual([0, 100, 300, 700])
  })

  it('retries a call that gets no answer within a second', async () => {
    const gateway = new ScriptedGateway(['hangs', 'ok'])

    const response = await runWithTestClock(openShop(gateway).checkout(order))

    expect(response.status).toBe(201)
    expect(gateway.attempts).toEqual([0, 1100])
  })

  it('answers 402 when the card is declined, and charges nothing', async () => {
    const gateway = new ScriptedGateway(['declined', 'declined', 'declined', 'declined'])

    const response = await runWithTestClock(openShop(gateway).checkout(order))

    expect(response).toEqual({ status: 402, body: 'Your card was declined' })
    expect(gateway.charges).toEqual([])
  })
})
