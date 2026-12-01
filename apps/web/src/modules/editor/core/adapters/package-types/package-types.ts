import ts from 'typescript-6'

import { isAnalyzedPath, type LanguageServiceFiles } from '../../domain/language-service.domain-model.ts'

export type PackageTypeRequest = {
  readonly name: string
  readonly version: string
  readonly specifiers: ReadonlyArray<string>
}

export type FetchText = (url: string) => Promise<string>

export type PackageTypesOptions = {
  readonly fileUrlTemplate: string
  readonly fetchText: FetchText
}

type PackageJson = {
  readonly exports?: unknown
  readonly types?: unknown
  readonly typings?: unknown
}

const TYPE_CONDITIONS = ['types', 'import', 'default']

const packageNameOf = (specifier: string) =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')

const isBare = (specifier: string) => !/^(\.|\/|[a-z]+:)/.test(specifier)

const dependenciesOf = (files: LanguageServiceFiles): Readonly<Record<string, unknown>> => {
  const content = files['package.json']
  if (content === undefined) return {}
  try {
    const parsed: unknown = JSON.parse(content)
    const dependencies =
      typeof parsed === 'object' && parsed !== null && 'dependencies' in parsed ? parsed.dependencies : undefined
    return typeof dependencies === 'object' && dependencies !== null ? { ...dependencies } : {}
  } catch {
    return {}
  }
}

export const packageTypeRequestsOf = (files: LanguageServiceFiles): ReadonlyArray<PackageTypeRequest> => {
  const dependencies = dependenciesOf(files)
  const specifiers = Object.entries(files)
    .filter(([path]) => isAnalyzedPath(path))
    .flatMap(([, content]) => ts.preProcessFile(content, true, true).importedFiles.map((file) => file.fileName))
    .filter(isBare)
  return Object.entries(dependencies).flatMap(([name, version]) => {
    const imported = [...new Set(specifiers.filter((specifier) => packageNameOf(specifier) === name))].toSorted()
    return typeof version === 'string' && imported.length > 0 ? [{ name, version, specifiers: imported }] : []
  })
}

const targetOf = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value
  if (typeof value !== 'object' || value === null) return undefined
  const conditions: Readonly<Record<string, unknown>> = { ...value }
  for (const condition of TYPE_CONDITIONS) {
    const target = targetOf(conditions[condition])
    if (target !== undefined) return target
  }
  return undefined
}

const exportTargetOf = (exports: unknown, subpath: string): string | undefined => {
  if (typeof exports !== 'object' || exports === null || !Object.keys(exports).some((key) => key.startsWith('.')))
    return subpath === '.' ? targetOf(exports) : undefined
  const entries: Readonly<Record<string, unknown>> = { ...exports }
  if (subpath in entries) return targetOf(entries[subpath])
  for (const [key, value] of Object.entries(entries)) {
    const star = key.indexOf('*')
    if (star === -1) continue
    const [prefix, suffix] = [key.slice(0, star), key.slice(star + 1)]
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix))
      return targetOf(value)?.replace('*', subpath.slice(prefix.length, subpath.length - suffix.length))
  }
  return undefined
}

const declarationOf = (path: string) => {
  const clean = path.replace(/^\.\//, '')
  if (clean.endsWith('.d.ts')) return clean
  if (/\.[cm]?[jt]s$/.test(clean)) return clean.replace(/\.[cm]?[jt]s$/, '.d.ts')
  return `${clean}.d.ts`
}

const entryOf = (manifest: PackageJson, name: string, specifier: string): string | undefined => {
  const subpath = specifier === name ? '.' : `.${specifier.slice(name.length)}`
  if (manifest.exports !== undefined) {
    const target = exportTargetOf(manifest.exports, subpath)
    return target === undefined ? undefined : declarationOf(target)
  }
  if (subpath !== '.') return declarationOf(subpath)
  const types = manifest.types ?? manifest.typings
  return typeof types === 'string' ? declarationOf(types) : 'index.d.ts'
}

const relativeImportsOf = (path: string, content: string) => {
  const directory = path.split('/').slice(0, -1)
  return ts
    .preProcessFile(content, true, true)
    .importedFiles.map((file) => file.fileName)
    .filter((specifier) => specifier.startsWith('.'))
    .map((specifier) => {
      const segments = [...directory]
      for (const segment of specifier.split('/')) {
        if (segment === '..') segments.pop()
        else if (segment !== '.') segments.push(segment)
      }
      return declarationOf(segments.join('/'))
    })
}

const loadPackage = async (
  { name, version, specifiers }: PackageTypeRequest,
  { fileUrlTemplate, fetchText }: PackageTypesOptions
): Promise<Readonly<Record<string, string>>> => {
  const urlOf = (path: string) =>
    fileUrlTemplate.replace('{name}', name).replace('{version}', encodeURIComponent(version)).replace('{path}', path)
  const fetchOrSkip = (path: string) => fetchText(urlOf(path)).catch(() => undefined)

  const manifestText = await fetchOrSkip('package.json')
  if (manifestText === undefined) return {}
  let parsed: unknown
  try {
    parsed = JSON.parse(manifestText)
  } catch {
    return {}
  }
  if (typeof parsed !== 'object' || parsed === null) return {}
  const manifest: PackageJson = { ...parsed }

  const types: Record<string, string> = { [`/node_modules/${name}/package.json`]: manifestText }
  const started = new Set<string>()
  const visit = async (path: string): Promise<void> => {
    if (started.has(path)) return
    started.add(path)
    const content = await fetchOrSkip(path)
    if (content === undefined) return
    types[`/node_modules/${name}/${path}`] = content
    await Promise.all(relativeImportsOf(path, content).map(visit))
  }
  const entries = specifiers.map((specifier) => entryOf(manifest, name, specifier))
  await Promise.all(entries.filter((entry) => entry !== undefined).map(visit))
  return types
}

export const loadPackageTypes = async (
  requests: ReadonlyArray<PackageTypeRequest>,
  options: PackageTypesOptions
): Promise<Readonly<Record<string, string>>> => {
  const loaded = await Promise.all(requests.map((request) => loadPackage(request, options)))
  return Object.fromEntries(loaded.flatMap((types) => Object.entries(types)))
}
