import type { RuntimeKind } from '@typika/manifest'
import type { ProjectPath } from '@typika/runtime-core'
import { useEffect, useRef, useState } from 'react'

import { useEditFiles, type FileEdit } from '../../../editor/ui/hooks/use-edit-files.ts'
import { useProjectPreview } from '../../../runtime/ui/hooks/use-project-preview.ts'
import { useSandboxRuntime } from '../../../runtime/ui/hooks/use-sandbox-runtime.ts'
import { useWriteProjectFiles } from '../../../runtime/ui/hooks/use-write-project-files.ts'
import { EmbedPanel } from '../../core/domain/constants/embed-option.constant.ts'
import { runsOnLoad, type EmbedOptions } from '../../core/domain/embed.domain-model.ts'

type EmbedAction = 'run' | 'test'

const NO_EDITS = () => undefined

export const useEmbedRuntime = (
  projectKey: string,
  options: EmbedOptions,
  runtime: RuntimeKind | undefined,
  hasPage = false
) => {
  const isSecure = window.isSecureContext
  const [isStarted, setStarted] = useState(false)
  const [pendingAction, setPendingAction] = useState<EmbedAction | undefined>(undefined)
  const unsynced = useRef(new Map<ProjectPath, string>())
  const writeFiles = useWriteProjectFiles(projectKey)
  const edits = useEditFiles({
    onPersist: NO_EDITS,
    onSync: (synced: ReadonlyArray<FileEdit>) => {
      if (isStarted) return writeFiles(synced)
      for (const [path, content] of synced) unsynced.current.set(path, content)
    },
  })
  const takePending = () => {
    const writes = [...unsynced.current, ...edits.commitPending()]
    unsynced.current.clear()
    return writes
  }
  const sandbox = useSandboxRuntime(projectKey, takePending, { isStarted })
  const preview = useProjectPreview(projectKey, takePending)
  const showsPage = hasPage && options.panel === EmbedPanel.PREVIEW
  const handleRunNow = () => (showsPage ? preview.handleRefresh() : sandbox.handleRun())

  const start = (action: EmbedAction) => {
    if (!isSecure) return
    if (isStarted && sandbox.status === 'ready') return action === 'run' ? handleRunNow() : sandbox.handleTest()
    setStarted(true)
    setPendingAction(action)
  }

  useEffect(() => {
    if (sandbox.status !== 'ready' || pendingAction === undefined) return
    setPendingAction(undefined)
    if (pendingAction === 'run') handleRunNow()
    else sandbox.handleTest()
  }, [sandbox.status, pendingAction])

  useEffect(() => {
    if (runtime !== undefined && runsOnLoad(options, runtime))
      start(options.panel === EmbedPanel.TESTS ? 'test' : 'run')
  }, [runtime])

  return {
    ...sandbox,
    status: isSecure ? sandbox.status : ('insecure' as const),
    isRunning: sandbox.isRunning || preview.isLoading || pendingAction === 'run',
    showsPage,
    preview,
    isTesting: sandbox.isTesting || pendingAction === 'test',
    handleChange: edits.handleChange,
    editedContentOf: edits.editedContentOf,
    editedFiles: edits.editedFiles,
    handleRun: () => start('run'),
    handleTest: () => start('test'),
  }
}
