# 0037 — npm dependencies in the catalogue: pinned, allowed by name, from the package CDN

**Status**: Accepted · 2026-12-01 · slice 1 of M9

## Context

Templates of the official catalogue depend on nothing outside the standard library and the test tool
([authoring guide §3](../guides/template-authoring.md)). M9 teaches [Effect](https://effect.website): its templates
import `effect`, so the rule needs an exception.

The sandbox already runs npm packages. The `browser-js` runtime resolves an import listed in `package.json` to the
package CDN, at the version written there, and loads it as an external module
([runtimes](../specs/runtimes.md)). jsDelivr answers with `Access-Control-Allow-Origin: *` and
`Cross-Origin-Resource-Policy: cross-origin`, which the runtime frame's COEP needs, and its origin is in the frame's
`script-src` and `connect-src`.

`template-check` did not. It runs the exercises in Node with the sandbox's bundler and runner, by importing the
bundled tests as `data:` URLs; Node refuses to import an `https:` URL, so a template that imports a package failed to
build.

Measured on 2026-12-01 with `effect@4.1.7` on jsDelivr (`+esm`, uncompressed):

| Module | Size |
|---|---|
| `effect` | 899 KB, then imports every subpath |
| `effect/Effect` | 89 KB |
| `effect/Schema` | 311 KB |
| `effect/Layer` | 51 KB |

Each subpath is a self-contained bundle: `effect/Effect` and `effect/Schema` each carry their own copy of the core.
Mixed together they still work: a `Schema` decoding run by `Effect.runSync` of the other bundle, with a service
provided by a `Layer`, gives the right value and the right `SchemaError`, because Effect keys its internals by global
symbols. Node loads these four modules from the CDN in about 210 ms.

## Decision

- **A template may import an allowed package.** `template-check` keeps the list (`effect` for now); adding a package
  is a PR that changes it, and its review asks what the package teaches that the standard library cannot. Packages
  go in `dependencies`. `devDependencies` stay `typescript` and `vitest`, which the sandbox never loads.
- **Exact versions only.** `"effect": "4.1.7"`, never `^4.1.7`: the sandbox, `template-check` and the learner who
  exports the template run the same code. Renovate updates them like the rest.
- **The package CDN is the only source**, in the sandbox as in `template-check`. `template-check` installs Node module
  hooks that resolve `https:` imports, and the absolute paths a CDN module imports, against the CDN, and serve the
  sources it downloaded before running the tests. It judges a template with the same modules as the sandbox, and needs
  the network to check a template that has dependencies.
- **Templates import subpaths** (`import * as Effect from 'effect/Effect'`): a few subpaths weigh less than the root
  module, which downloads them all.
- **Names and topics.** An Effect template is named `effect-<concept>-ts`, its base `effect-<concept>-base-ts`, written
  in plain TypeScript. Its primary topic is the concept it teaches in the existing categories
  (`principle/dependency-inversion`, `architecture/hexagonal`, a new `fundamental/<slug>`), and `library = ["effect"]`
  says it uses Effect.

## Consequences

- The [authoring guide](../guides/template-authoring.md) allows the packages of the list and requires exact versions.
- A template with dependencies cannot be checked offline. Templates without dependencies are not affected.
- The residual risk of a compromised CDN, already accepted for third-party templates ([security](../specs/security.md)),
  now covers official templates too; exact versions limit it to what was reviewed.
- The editor does not know the types of a package yet: slice 2 of M9 loads them.

## Rejected alternatives

- **`node_modules` for `template-check`**: an npm install runs the package's Node build, not the CDN bundle the
  sandbox runs, so the two could disagree on the same template.
- **Bundling packages into the project with esbuild**: the sandbox would no longer share the CDN cache between
  projects, and every run would bundle hundreds of kilobytes again.
- **Importing `effect` from its root**: one import line, but 899 KB plus every subpath for a template that uses four.
