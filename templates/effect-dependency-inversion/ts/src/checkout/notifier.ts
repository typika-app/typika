import * as Context from 'effect/Context'
import type * as Effect from 'effect/Effect'

// #region tour:services
export class Notifier extends Context.Service<
  Notifier,
  {
    readonly notify: (recipient: string, message: string) => Effect.Effect<void>
  }
>()('Notifier') {}
// #endregion
