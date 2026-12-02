import { AsyncResult, Atom } from 'effect/reactivity'

import type { ShopApi } from '../shop-api/shop-api.ts'
import { fetchOrder } from './fetch-order.ts'
import type { Order } from './order.ts'
import type { OrderNotFoundError, ShopUnavailableError } from './order-errors.ts'
import { notFoundMessage, SHOP_UNAVAILABLE_MESSAGE, type OrderView } from './order-view.ts'

// #region tour:effect-atom
export const orderAtom = (api: ShopApi, orderId: string) => Atom.make(fetchOrder(api, orderId))
// #endregion

// #region tour:async-result
export const toView: (result: AsyncResult.AsyncResult<Order, OrderNotFoundError | ShopUnavailableError>) => OrderView =
  AsyncResult.matchWithError({
    onInitial: () => ({ _tag: 'Loading' }),
    onSuccess: ({ value }) => ({ _tag: 'Shown', order: value }),
    onError: (error) => ({
      _tag: 'Failed',
      message: error._tag === 'OrderNotFoundError' ? notFoundMessage(error.orderId) : SHOP_UNAVAILABLE_MESSAGE,
    }),
    onDefect: () => ({ _tag: 'Failed', message: SHOP_UNAVAILABLE_MESSAGE }),
  })
// #endregion
