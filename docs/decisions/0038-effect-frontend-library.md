# 0038 — Effect frontend templates: Effect Atom from `effect`, rendered without React

**Status**: Accepted · 2026-12-02 · slice 4 of M9

## Context

Slice 4 of M9 writes frontend templates on Effect. The roadmap names two candidates: Effect UI if it has a stable,
published home by then, Effect Atom otherwise (risk R11).

On 2026-12-02, Effect UI has no package on npm and its repository has been archived since 2026-12-01. Effect Atom is
part of `effect` 4: `effect/reactivity/Atom`, `AtomRegistry` and `AsyncResult` ship in the package that
[0037](0037-npm-dependencies-in-the-catalogue.md) already allows. The React bindings are a separate package,
`@effect/atom-react`, which the app uses ([0006](0006-effect-atom-instead-of-redux.md)) and which needs `react`,
`react-dom` and `scheduler` beside it.

Measured on 2026-12-02 with `effect@4.1.7` on jsDelivr (`+esm`, uncompressed): `effect/reactivity/Atom` 133 KB,
`AtomRegistry` 60 KB, `AsyncResult` 80 KB. In Node, without a DOM, an `AtomRegistry` reads atoms, updates them,
recomputes the derived ones, and notifies subscribers. An atom built from an `Effect` goes from `Initial` to `Success`
or `Failure`.

## Decision

The frontend templates of M9 use **Effect Atom from `effect`**: state in `Atom.make`, derived state in `Atom.map` or a
read function, async state in an atom built from an `Effect`, read through `AsyncResult`. An `AtomRegistry` holds the
values.

They **render without React**. A small `render` function writes the DOM of `index.html` from the values, and the page
subscribes to the atoms through the registry. The tests drive the atoms through a registry, with no DOM, in the
`browser-js` runtime and in Node. The preview of the sandbox shows the page.

The list of allowed packages stays at `effect` alone.

## Consequences

- No new package to allow, pin or watch. The diff between a base and its template shows Effect, not a view library.
- The view code is a few lines of plain DOM, which a React developer reads but would not write. The `trade-offs` step
  of each template says that the same atoms plug into React through `@effect/atom-react` and `useAtomValue`.
- The templates need the `browser-js` preview, which no template has needed so far. Slice 4 builds it first.
- If Effect UI gets a stable home later, a new template can use it, with its own entry in the allowed list.

## Rejected alternatives

- **Effect UI**: not published, repository archived.
- **React with `@effect/atom-react`**: four packages to allow and pin instead of one, JSX settings in the sandbox and
  in `template-check`, and a diff where hooks and components hide what Effect changes.
- **A third-party framework built on Effect** (for instance Effex): projects outside Effect, which the catalogue would
  teach as if they were Effect itself.
