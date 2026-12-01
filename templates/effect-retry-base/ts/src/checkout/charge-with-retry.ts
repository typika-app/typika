import { GatewayUnavailableError, type PaymentGateway } from '../payment/payment-gateway.ts'
import type { Money } from '../shop/money.ts'

const RETRIES = 3
const FIRST_DELAY_MS = 100
const TIMEOUT_MS = 1_000

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const withTimeout = <A>(call: Promise<A>, ms: number): Promise<A> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new GatewayUnavailableError(`No answer within ${ms} ms`)), ms)
  })
  return Promise.race([call, timeout]).finally(() => clearTimeout(timer))
}

export const chargeWithRetry = async (gateway: PaymentGateway, email: string, amount: Money): Promise<void> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await withTimeout(gateway.charge(email, amount), TIMEOUT_MS)
    } catch (error) {
      if (attempt === RETRIES) throw error
      await sleep(FIRST_DELAY_MS * 2 ** attempt)
    }
  }
}
