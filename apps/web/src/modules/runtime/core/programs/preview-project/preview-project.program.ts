import type { RuntimeSession } from '@typika/runtime-core'
import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'

import { AppConfig } from '../../../../shared/core/ports/app-config.port.ts'
import type { FileWrite } from '../../domain/file-write.domain-model.ts'
import { PREVIEW_FRAME_PATH } from '../../domain/preview-frame-protocol.domain-model.ts'
import { writeProjectFilesProgram } from '../write-project-files/write-project-files.program.ts'

export type ProjectPreview = {
  readonly frameUrl: string
  readonly html: string
}

export const previewProjectProgram = (session: RuntimeSession, writes: ReadonlyArray<FileWrite>) =>
  Effect.gen(function* () {
    const { runtimeOrigin } = yield* AppConfig
    yield* writeProjectFilesProgram(session, writes)
    const page = yield* session.preview
    return Option.map(page, ({ html }): ProjectPreview => ({ frameUrl: `${runtimeOrigin}${PREVIEW_FRAME_PATH}`, html }))
  })
