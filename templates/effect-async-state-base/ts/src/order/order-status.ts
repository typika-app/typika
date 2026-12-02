import type { ShopApi } from '../shop-api/shop-api.ts'
import type { Order } from './order.ts'
import { notFoundMessage, SHOP_UNAVAILABLE_MESSAGE, type OrderView } from './order-view.ts'

export class OrderStatus {
  private loading = false
  private error: string | undefined
  private order: Order | undefined
  private readonly listeners = new Set<(view: OrderView) => void>()
  private readonly api: ShopApi
  private readonly orderId: string

  constructor(api: ShopApi, orderId: string) {
    this.api = api
    this.orderId = orderId
    void this.load()
  }

  view(): OrderView {
    if (this.loading) return { _tag: 'Loading' }
    if (this.error !== undefined) return { _tag: 'Failed', message: this.error }
    if (this.order !== undefined) return { _tag: 'Shown', order: this.order }
    return { _tag: 'Loading' }
  }

  onChange(listener: (view: OrderView) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  refresh(): void {
    void this.load()
  }

  private async load(): Promise<void> {
    this.loading = true
    this.notify()
    try {
      const answer = await this.api.getOrder(this.orderId)
      if (answer.status === 200) {
        this.order = answer.order
        this.error = undefined
      } else {
        this.error = answer.status === 404 ? notFoundMessage(this.orderId) : SHOP_UNAVAILABLE_MESSAGE
      }
    } catch {
      this.error = SHOP_UNAVAILABLE_MESSAGE
    }
    this.loading = false
    this.notify()
  }

  private notify(): void {
    const view = this.view()
    for (const listener of this.listeners) listener(view)
  }
}
