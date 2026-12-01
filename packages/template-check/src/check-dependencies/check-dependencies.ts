import { makeIssue, ManifestIssueCode, type ManifestIssue, type TemplateFiles } from '@typika/manifest'

const ALLOWED_DEPENDENCIES: ReadonlySet<string> = new Set(['effect'])
const ALLOWED_DEV_DEPENDENCIES: ReadonlySet<string> = new Set(['typescript', 'vitest'])
const EXACT_VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/

const textOf = (content: string | Uint8Array) =>
  typeof content === 'string' ? content : new TextDecoder().decode(content)

const entriesOf = (value: unknown): ReadonlyArray<readonly [string, unknown]> =>
  typeof value === 'object' && value !== null ? Object.entries(value) : []

const issuesOf = (field: unknown, allowed: ReadonlySet<string>): ReadonlyArray<ManifestIssue> =>
  entriesOf(field).flatMap(([name, version]) => {
    if (!allowed.has(name))
      return [
        makeIssue(
          ManifestIssueCode.DEPENDENCY_NOT_ALLOWED,
          'package.json',
          `Package "${name}" is not allowed in an official template.`
        ),
      ]
    if (typeof version !== 'string' || !EXACT_VERSION.test(version))
      return [
        makeIssue(
          ManifestIssueCode.DEPENDENCY_NOT_PINNED,
          'package.json',
          `Package "${name}" must be pinned to an exact version, not "${String(version)}".`
        ),
      ]
    return []
  })

export const checkDependencies = (files: TemplateFiles): ReadonlyArray<ManifestIssue> => {
  const content = files.get('package.json')
  if (content === undefined) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(textOf(content))
  } catch {
    return [makeIssue(ManifestIssueCode.INVALID_VALUE, 'package.json', 'package.json is not valid JSON.')]
  }
  const { dependencies, devDependencies } = (parsed ?? {}) as { dependencies?: unknown; devDependencies?: unknown }
  return [...issuesOf(dependencies, ALLOWED_DEPENDENCIES), ...issuesOf(devDependencies, ALLOWED_DEV_DEPENDENCIES)]
}
