import { act, renderHook, waitFor } from '@testing-library/react'
import * as Layer from 'effect/Layer'
import { describe, expect, it } from 'vitest'

import { makeRegistryWrapper } from '../../../app/__tests__/registry-wrapper.tsx'
import { makeLanguageServiceInMemory } from '../../../editor/core/editor.test-layer.ts'
import { makeExerciseProgressInMemory } from '../../../exercise/core/exercise.test-layer.ts'
import { GITHUB_TEST_CONFIG } from '../../../github/core/github.test-layer.ts'
import { templateFiles } from '../../../project/__tests__/template.factory.ts'
import { makeProjectStorageInMemory, makeProjectTestLayer } from '../../../project/core/project.test-layer.ts'
import { AppConfig } from '../../../shared/core/ports/app-config.port.ts'
import { LOCATED_DIAGNOSTIC, makeFakeRuntime, projectPath } from '../../__tests__/runtime.factory.ts'
import type { FileWrite } from '../../core/domain/file-write.domain-model.ts'
import { makeRuntimeTestLayer } from '../../core/runtime.test-layer.ts'
import { useProjectPreview } from './use-project-preview.ts'

const renderPreview = (pending: ReadonlyArray<FileWrite>) => {
  const wrapper = makeRegistryWrapper(
    Layer.mergeAll(
      makeProjectTestLayer({ 'sample-ts': templateFiles() }, makeProjectStorageInMemory()),
      makeRuntimeTestLayer(makeFakeRuntime().port),
      makeLanguageServiceInMemory().layer,
      makeExerciseProgressInMemory().layer,
      Layer.succeed(AppConfig, GITHUB_TEST_CONFIG)
    )
  )
  return renderHook(() => useProjectPreview('sample-ts', () => pending), { wrapper })
}

describe('useProjectPreview', () => {
  it('shows nothing until it is refreshed', () => {
    const { result } = renderPreview([])

    expect(result.current.preview).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
  })

  it('writes the pending files, then exposes the page and the frame that shows it', async () => {
    const { result } = renderPreview([[projectPath('index.html'), '<main id="cart"></main>']])

    act(() => result.current.handleRefresh())

    await waitFor(() =>
      expect(result.current.preview).toEqual({
        frameUrl: 'https://typika-run.example.net/runtime/preview.html',
        html: '<main id="cart"></main>',
      })
    )
  })

  it('exposes the diagnostics of a page whose script does not compile', async () => {
    const { result } = renderPreview([[projectPath('index.html'), 'syntax error']])

    act(() => result.current.handleRefresh())

    await waitFor(() => expect(result.current.diagnostics).toEqual([LOCATED_DIAGNOSTIC]))
    expect(result.current.failure).toBeUndefined()
  })
})
