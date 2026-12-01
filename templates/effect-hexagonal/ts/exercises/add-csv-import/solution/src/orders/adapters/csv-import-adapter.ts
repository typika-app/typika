import * as Effect from 'effect/Effect'

import type { OrderId } from '../domain/order.ts'
import { placeOrder } from '../order-service.ts'

export type ImportReport = {
  readonly imported: readonly OrderId[]
  readonly rejectedLines: readonly number[]
}

export const importOrders = (csv: string) =>
  Effect.gen(function* () {
    const imported: OrderId[] = []
    const rejectedLines: number[] = []
    const [, ...rows] = csv.trim().split('\n')
    for (const [index, row] of rows.entries()) {
      const [email = '', name = '', sku = '', unitPriceCents = '', quantity = ''] = row.split(',')
      const placed = yield* placeOrder({
        customer: { name, email },
        lines: [{ sku, unitPriceCents: Number(unitPriceCents), quantity: Number(quantity) }],
      }).pipe(
        Effect.map((order) => order.id),
        Effect.catchTag('InvalidOrderError', () => Effect.succeed(undefined))
      )
      if (placed === undefined) rejectedLines.push(index + 2)
      else imported.push(placed)
    }
    const report: ImportReport = { imported, rejectedLines }
    return report
  })
