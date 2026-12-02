import * as Comlink from 'comlink'
import * as Effect from 'effect/Effect'
import libraries from 'virtual:typika/typescript-libraries'

import { fetchPublicConfig } from '../../../../shared/core/adapters/app-config.fetch.adapter.ts'
import { DEFAULT_PACKAGE_FILE_URL_TEMPLATE } from '../../../../shared/core/public-config/public-config-from-env.ts'
import {
  isAnalyzedPath,
  type LanguageServiceFiles,
  type TypeScriptProject,
} from '../../domain/language-service.domain-model.ts'
import { cachedFetchText } from '../package-types/cached-fetch-text.ts'
import { loadPackageTypes, packageTypeRequestsOf } from '../package-types/package-types.ts'
import { makeTypeScriptProject, wantsDomLibraries } from './typescript-project.ts'

const OPEN_TYPES_WAIT_MS = 10_000

let project: TypeScriptProject | undefined
let files: Record<string, string> = {}
let requested = new Set<string>()
let domLoaded = false

const fileUrlTemplate = Effect.runPromise(
  fetchPublicConfig('/config.json').pipe(
    Effect.map((config) => config.packageFileUrlTemplate ?? DEFAULT_PACKAGE_FILE_URL_TEMPLATE),
    Effect.orElseSucceed(() => DEFAULT_PACKAGE_FILE_URL_TEMPLATE)
  )
)

const opened = () => {
  if (project === undefined) throw new Error('The language service has no project open')
  return project
}

const loadMissingTypes = async () => {
  const requests = packageTypeRequestsOf(files)
    .map((request) => ({
      ...request,
      specifiers: request.specifiers.filter((specifier) => !requested.has(`${request.version} ${specifier}`)),
    }))
    .filter((request) => request.specifiers.length > 0)
  if (requests.length === 0) return
  for (const { version, specifiers } of requests)
    for (const specifier of specifiers) requested.add(`${version} ${specifier}`)
  const types = await loadPackageTypes(requests, { fileUrlTemplate: await fileUrlTemplate, fetchText: cachedFetchText })
  opened().addLibraries(types)
}

const loadDomLibraries = async () => {
  if (domLoaded || !wantsDomLibraries(files['tsconfig.json'])) return
  domLoaded = true
  const { default: dom } = await import('virtual:typika/typescript-dom-libraries')
  opened().addLibraries(dom)
}

const isTypeSource = (path: string) => path === 'package.json' || isAnalyzedPath(path)

const api = {
  open: async (next: LanguageServiceFiles) => {
    files = { ...next }
    requested = new Set()
    domLoaded = false
    project = makeTypeScriptProject({ libraries, files: next })
    await Promise.race([
      Promise.all([loadDomLibraries(), loadMissingTypes()]),
      new Promise((resolve) => setTimeout(resolve, OPEN_TYPES_WAIT_MS)),
    ])
  },
  updateFile: async (path: string, content: string) => {
    files[path] = content
    opened().updateFile(path, content)
    if (path === 'tsconfig.json') await loadDomLibraries()
    if (isTypeSource(path)) await loadMissingTypes()
  },
  removeFile: (path: string) => {
    files = Object.fromEntries(Object.entries(files).filter(([known]) => known !== path))
    opened().removeFile(path)
  },
  diagnostics: (path: string) => opened().diagnostics(path),
  projectDiagnostics: () => opened().projectDiagnostics(),
  completions: (path: string, position: number) => opened().completions(path, position),
  completionChanges: (...args: Parameters<TypeScriptProject['completionChanges']>) =>
    opened().completionChanges(...args),
  completionDetails: (...args: Parameters<TypeScriptProject['completionDetails']>) =>
    opened().completionDetails(...args),
  quickInfo: (path: string, position: number) => opened().quickInfo(path, position),
  signatureHelp: (path: string, position: number) => opened().signatureHelp(path, position),
  definition: (path: string, position: number) => opened().definition(path, position),
  references: (path: string, position: number) => opened().references(path, position),
  rename: (path: string, position: number, newName: string) => opened().rename(path, position, newName),
}

export type LanguageServiceWorkerApi = typeof api

Comlink.expose(api)
