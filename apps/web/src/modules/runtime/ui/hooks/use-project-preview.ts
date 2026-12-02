import { useAtom } from '@effect/atom-react'
import { RuntimeCompileError, type Diagnostic } from '@typika/runtime-core'
import * as Cause from 'effect/Cause'
import * as Option from 'effect/Option'
import * as AsyncResult from 'effect/reactivity/AsyncResult'

import { previewProjectAtom } from '../../core/atoms/runtime.atoms.ts'
import type { FileWrite } from '../../core/domain/file-write.domain-model.ts'
import { describeCause } from '../../core/domain/runtime-error-data.ts'

const NO_DIAGNOSTICS: ReadonlyArray<Diagnostic> = []

const failureOf = <A, E>(result: AsyncResult.AsyncResult<A, E>) => {
  if (!AsyncResult.isFailure(result) || Cause.hasInterruptsOnly(result.cause)) return undefined
  return Option.getOrUndefined(Cause.findErrorOption(result.cause)) ?? Cause.squash(result.cause)
}

export const useProjectPreview = (templateName: string, takePending: () => ReadonlyArray<FileWrite>) => {
  const [result, preview] = useAtom(previewProjectAtom(templateName))
  const failure = failureOf(result)
  const isCompileError = failure instanceof RuntimeCompileError
  return {
    preview: Option.getOrUndefined(Option.flatten(AsyncResult.value(result))),
    isLoading: AsyncResult.isWaiting(result),
    diagnostics: isCompileError ? failure.diagnostics : NO_DIAGNOSTICS,
    failure: failure === undefined || isCompileError ? undefined : describeCause(failure),
    handleRefresh: () => preview(takePending()),
  }
}
