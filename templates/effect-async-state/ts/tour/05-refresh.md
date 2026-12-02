+++
id = "refresh"
title = "Refresh"
file = "src/open-order-status.ts"
region = "refresh"
+++

`registry.mount` starts the atom, and keeps it running while the page is open. `registry.refresh` runs the `Effect`
again. Until the new answer arrives, the value stays the last `Success` or `Failure`, with `waiting` set.

When a refresh starts while another is on its way, the registry interrupts the older run. Its answer can still come
back from the API, but nothing writes it: only the latest run sets the value. The test
`keeps the latest answer when an older one arrives late` checks it, and the base would fail it.

`registry.subscribe` calls the page with each new result, including the `waiting` ones.
