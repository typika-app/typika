import { describe, expect, it } from 'vitest'

import { checkDependencies } from './check-dependencies.ts'

const packageJson = (content: object) => new Map([['package.json', JSON.stringify(content)]])

const DEV_DEPENDENCIES = { typescript: '7.0.2', vitest: '5.0.3' }

describe('checkDependencies', () => {
  it('accepts an allowed package at an exact version', () => {
    expect(
      checkDependencies(packageJson({ dependencies: { effect: '4.1.7' }, devDependencies: DEV_DEPENDENCIES }))
    ).toEqual([])
  })

  it('accepts a template without package.json', () => {
    expect(checkDependencies(new Map())).toEqual([])
  })

  it('rejects a version range', () => {
    expect(checkDependencies(packageJson({ dependencies: { effect: '^4.1.7' } }))).toMatchObject([
      { code: 'E_DEPENDENCY_NOT_PINNED', path: 'package.json' },
    ])
  })

  it('rejects a package that is not on the list', () => {
    expect(checkDependencies(packageJson({ dependencies: { lodash: '4.17.21' } }))).toMatchObject([
      { code: 'E_DEPENDENCY_NOT_ALLOWED', path: 'package.json' },
    ])
  })

  it('rejects a development dependency other than the test tool and the compiler', () => {
    expect(
      checkDependencies(packageJson({ devDependencies: { ...DEV_DEPENDENCIES, '@effect/vitest': '4.1.7' } }))
    ).toMatchObject([{ code: 'E_DEPENDENCY_NOT_ALLOWED', path: 'package.json' }])
  })
})
