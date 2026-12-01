import { describe, expect, it } from 'vitest'

import { loadPackageTypes, packageTypeRequestsOf } from './package-types.ts'

const FILE_URL_TEMPLATE = 'https://cdn.test/npm/{name}@{version}/{path}'

const CDN: Readonly<Record<string, string>> = {
  'https://cdn.test/npm/effect@4.1.7/package.json': JSON.stringify({
    name: 'effect',
    exports: { '.': './dist/index.js', './*': './dist/*.js', './package.json': './package.json' },
  }),
  'https://cdn.test/npm/effect@4.1.7/dist/Effect.d.ts':
    "import type * as Exit from './Exit.ts'\nimport { pipe } from './Function.js'\nexport interface Effect<A, E, R> {}\n",
  'https://cdn.test/npm/effect@4.1.7/dist/Exit.d.ts':
    "import type { Effect } from './Effect.ts'\nexport type Exit = {}\n",
  'https://cdn.test/npm/effect@4.1.7/dist/Function.d.ts': 'export declare const pipe: unknown\n',
  'https://cdn.test/npm/legacy@1.0.0/package.json': JSON.stringify({ name: 'legacy', types: 'lib/main.d.ts' }),
  'https://cdn.test/npm/legacy@1.0.0/lib/main.d.ts': "export * from './more'\n",
  'https://cdn.test/npm/legacy@1.0.0/lib/more.d.ts': 'export declare const more: number\n',
}

const fetched: Array<string> = []

const fetchText = async (url: string) => {
  fetched.push(url)
  const text = CDN[url]
  if (text === undefined) throw new Error(`404 ${url}`)
  return text
}

const load = (files: Readonly<Record<string, string>>) =>
  loadPackageTypes(packageTypeRequestsOf(files), { fileUrlTemplate: FILE_URL_TEMPLATE, fetchText })

describe('packageTypeRequestsOf', () => {
  it('lists the declared packages that the project imports, with their subpaths', () => {
    expect(
      packageTypeRequestsOf({
        'package.json': JSON.stringify({
          dependencies: { effect: '4.1.7', unused: '1.0.0' },
          devDependencies: { vitest: '5.0.3' },
        }),
        'src/a.ts': "import * as Effect from 'effect/Effect'\nimport { it } from 'vitest'\n",
        'src/b.ts': "import type * as Schema from 'effect/Schema'\nimport { money } from './money.ts'\n",
        'exercises/x/start/src/c.ts': "import * as Layer from 'effect/Layer'\n",
      })
    ).toEqual([{ name: 'effect', version: '4.1.7', specifiers: ['effect/Effect', 'effect/Schema'] }])
  })

  it('lists nothing without a package.json', () => {
    expect(packageTypeRequestsOf({ 'src/a.ts': "import * as Effect from 'effect/Effect'\n" })).toEqual([])
  })
})

describe('loadPackageTypes', () => {
  it('downloads the declarations a subpath reaches, under node_modules', async () => {
    const types = await load({
      'package.json': JSON.stringify({ dependencies: { effect: '4.1.7' } }),
      'src/a.ts': "import * as Effect from 'effect/Effect'\n",
    })

    expect(Object.keys(types).toSorted()).toEqual([
      '/node_modules/effect/dist/Effect.d.ts',
      '/node_modules/effect/dist/Exit.d.ts',
      '/node_modules/effect/dist/Function.d.ts',
      '/node_modules/effect/package.json',
    ])
  })

  it('follows the types field of a package without exports', async () => {
    const types = await load({
      'package.json': JSON.stringify({ dependencies: { legacy: '1.0.0' } }),
      'src/a.ts': "import { more } from 'legacy'\n",
    })

    expect(types['/node_modules/legacy/lib/more.d.ts']).toBe('export declare const more: number\n')
  })

  it('leaves out a package the CDN does not serve', async () => {
    const types = await load({
      'package.json': JSON.stringify({ dependencies: { missing: '1.0.0', legacy: '1.0.0' } }),
      'src/a.ts': "import 'missing'\nimport { more } from 'legacy'\n",
    })

    expect(Object.keys(types).filter((path) => path.includes('missing'))).toEqual([])
    expect(types['/node_modules/legacy/lib/main.d.ts']).toBeDefined()
  })

  it('downloads each file once', async () => {
    fetched.length = 0
    await load({
      'package.json': JSON.stringify({ dependencies: { effect: '4.1.7' } }),
      'src/a.ts': "import * as Effect from 'effect/Effect'\nimport * as Exit from 'effect/Exit'\n",
    })

    expect(fetched.length).toBe(new Set(fetched).size)
  })
})
