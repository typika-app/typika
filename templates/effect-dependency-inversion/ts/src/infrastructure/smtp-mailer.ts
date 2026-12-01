import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { Notifier } from '../checkout/notifier.ts'

export const SmtpMailer = (host: string, port: number) =>
  Layer.succeed(Notifier, {
    notify: (recipient, message) =>
      Effect.sync(() => {
        console.log(`SMTP ${host}:${port} -> ${recipient}: ${message}`)
      }),
  })
