+++
id = "registry"
title = "The registry"
file = "src/open-cart.ts"
region = "registry"
+++

`AtomRegistry.make()` holds the values. The cart writes to one atom only: `registry.update(cartLines, ...)` with the
same pure functions as the base. `registry.get(cartView)` computes the view, and `registry.subscribe` calls the page
each time it changes.

`Atom.batch` wraps each write. `cartView` depends on `cartLines` through several paths; without the batch, the
registry would call the page once per path, with a count already new and a total still old. In a batch, listeners run
once, after every atom has its final value.
