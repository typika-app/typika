# 0039 — `browser-js` preview: a page of the runtime origin writes the project's page into a `srcdoc` frame

**Status**: Accepted · 2026-12-02 · slice 4 of M9

## Context

The frontend templates of M9 ([0038](0038-effect-frontend-library.md)) have a page: an `index.html` whose module
script writes the DOM. The workers of `browser-js` have no DOM, so the page needs a preview.

The runtimes spec put the preview in an iframe nested in the runtime frame, served by a Service Worker. The runtime
frame is hidden, though, and the app keeps one for the whole session. The preview has to be visible in the side
panel, and in the embed.

Spike of 2026-12-02, with the headers of the instance (COOP and COEP on the app and on the runtime origin, CORP
`cross-origin` on the runtime origin), in Chromium and WebKit:

- The app frames a page of the runtime origin. That page receives the HTML of the project, with its bundle inline,
  then writes it into an `<iframe srcdoc>` with `sandbox="allow-scripts allow-forms allow-modals"`.
- The project's page runs with an opaque origin. It imports `effect/reactivity/Atom` from jsDelivr, and an atom read
  through an `AtomRegistry` writes to its DOM.
- Several pages shown one after the other, three in a row, each replace the frame.

## Decision

- **The runtime builds the page.** `RuntimeSession.preview` returns `Option<PreviewPage>`, where `PreviewPage` is
  `{ html }`, or fails with `RuntimeCompileError`. `browser-js` reads `index.html` at the root of the project and
  bundles the module script named in it, the way it bundles a run. It then replaces that script with an inline
  `<script type="module">`. A project without `index.html` has no preview; `go` and `kotlin` have none.
- **A page of the runtime origin shows it.** `/runtime/preview.html` is served with the policy of the runtime frame,
  plus `'unsafe-inline'` for scripts and styles, which the nested `srcdoc` inherits. It announces itself to the app
  with `PreviewFrameReady` and accepts `ShowPreview { html }` from the app origin only. Each message replaces the
  nested frame. The runtime frame keeps its own policy, without `'unsafe-inline'`.
- **Run shows the page.** In the sandbox, a project with an `index.html` has a Preview tab, and Run rebuilds the page
  and opens that tab instead of running the entry in a worker. Tests still run in the workers. The embed shows the
  page with `panel=preview`.
- **The editor knows the DOM when the project asks for it.** When the `lib` of `tsconfig.json` names `dom`, the
  language service loads `lib.dom.d.ts` (2.3 MB, 358 KB compressed), in a chunk of its own. It then drops the
  sandbox's own declarations of `console` and the timers, which `lib.dom.d.ts` already has.

## Consequences

- Nothing is cached or revoked: the page lives as long as its frame. The "preview URLs" of the runtimes spec are gone.
- The console of the page is not relayed to the Console panel. A frontend template tests its state through atoms and a
  registry, not through the page.
- A page loads its other resources from the package CDN or inline: a `<link>` to a file of the project is not resolved.
  The frontend templates keep their styles in `index.html`.

## Rejected alternatives

- **A Service Worker on the runtime origin**: registered in a third-party frame, with a lifecycle and a cache to
  invalidate on each edit. It would resolve every file of the project, which no template needs yet.
- **A `blob:` document created by the runtime frame**: a frame with an opaque origin cannot load a `blob:` URL of
  another origin, and giving it `allow-same-origin` would hand the runtime origin to the project's code.
- **Making the runtime frame visible**: it is shared by the whole session and lives outside the side panel.
