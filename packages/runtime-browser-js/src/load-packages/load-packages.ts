import { registerHooks } from 'node:module'

import * as Data from 'effect/Data'

export type FetchText = (url: string) => Promise<string>

export type LoadPackagesResult =
  | { readonly _tag: 'Loaded' }
  | { readonly _tag: 'Failed'; readonly url: string; readonly reason: string }

const IMPORT_SPECIFIER = /(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+)["']/g

const sources = new Map<string, string>()
let hooksRegistered = false

const isRemote = (url: string) => /^https?:\/\//.test(url)

export const packageImportsOf = (code: string, moduleUrl?: string): ReadonlyArray<string> => {
  const imports = new Set<string>()
  for (const [, specifier = ''] of code.matchAll(IMPORT_SPECIFIER)) {
    if (isRemote(specifier)) imports.add(specifier)
    else if (moduleUrl !== undefined && /^\.{0,2}\//.test(specifier)) imports.add(new URL(specifier, moduleUrl).href)
  }
  return [...imports]
}

const registerPackageHooks = () => {
  if (hooksRegistered) return
  hooksRegistered = true
  registerHooks({
    resolve: (specifier, context, nextResolve) => {
      if (isRemote(specifier)) return { url: specifier, shortCircuit: true }
      if (context.parentURL !== undefined && isRemote(context.parentURL))
        return { url: new URL(specifier, context.parentURL).href, shortCircuit: true }
      return nextResolve(specifier, context)
    },
    load: (url, context, nextLoad) => {
      const source = sources.get(url)
      return source === undefined ? nextLoad(url, context) : { format: 'module', source, shortCircuit: true }
    },
  })
}

const download = async (url: string, fetchText: FetchText, pending: Map<string, Promise<void>>): Promise<void> => {
  if (sources.has(url)) return
  const started = pending.get(url)
  if (started !== undefined) return started
  const task = fetchText(url).then(async (source) => {
    sources.set(url, source)
    await Promise.all(packageImportsOf(source, url).map((next) => download(next, fetchText, pending)))
  })
  pending.set(url, task)
  return task
}

class DownloadFailed extends Data.TaggedError('DownloadFailed')<{ readonly url: string; readonly reason: string }> {}

export const fetchTextFromNetwork: FetchText = async (url) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(String(response.status))
  return response.text()
}

export const loadPackages = async (
  modules: ReadonlyArray<string>,
  fetchText: FetchText
): Promise<LoadPackagesResult> => {
  const pending = new Map<string, Promise<void>>()
  const fetchOrFail: FetchText = (url) =>
    fetchText(url).catch((error: unknown) => {
      throw new DownloadFailed({ url, reason: error instanceof Error ? error.message : String(error) })
    })
  try {
    await Promise.all(
      modules.flatMap((code) => packageImportsOf(code)).map((url) => download(url, fetchOrFail, pending))
    )
  } catch (error) {
    if (error instanceof DownloadFailed) return { _tag: 'Failed', url: error.url, reason: error.reason }
    throw error
  }
  registerPackageHooks()
  return { _tag: 'Loaded' }
}
