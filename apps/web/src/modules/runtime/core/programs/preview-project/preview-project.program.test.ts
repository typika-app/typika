import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import * as Option from 'effect/Option'
import { describe, expect, it } from 'vitest'

import { AppConfig } from '../../../../shared/core/ports/app-config.port.ts'
import { makeFakeRuntime, projectFixture, projectPath } from '../../../__tests__/runtime.factory.ts'
import type { FileWrite } from '../../domain/file-write.domain-model.ts'
import { previewProjectProgram } from './preview-project.program.ts'

const ConfigLayer = Layer.succeed(AppConfig, {
  publicUrl: 'https://typika.example.org',
  runtimeOrigin: 'https://typika-run.example.net',
  registryIndexUrl: '/registry/index.json',
  templateFileUrlTemplate: '/registry/gh/{owner}/{repo}@{ref}/{path}',
  templateListingUrlTemplate: '/registry/listing/gh/{owner}/{repo}@{ref}.json',
})

const previewWith = (writes: ReadonlyArray<FileWrite>) =>
  Effect.runPromise(
    Effect.scoped(
      Effect.flatMap(makeFakeRuntime().port.boot(projectFixture()), (session) => previewProjectProgram(session, writes))
    ).pipe(Effect.provide(ConfigLayer))
  )

describe('previewProjectProgram', () => {
  it('writes the pending files, then shows the page in the preview frame of the runtime origin', async () => {
    expect(await previewWith([[projectPath('index.html'), '<main></main>']])).toEqual(
      Option.some({ frameUrl: 'https://typika-run.example.net/runtime/preview.html', html: '<main></main>' })
    )
  })

  it('has no preview for a project without a page', async () => {
    expect(await previewWith([])).toEqual(Option.none())
  })
})
