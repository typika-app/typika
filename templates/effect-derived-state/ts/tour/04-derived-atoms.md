+++
id = "derived-atoms"
title = "Values derived from the lines"
file = "src/cart/cart-atoms.ts"
region = "derived-atoms"
+++

`Atom.map` builds an atom from another one and a function. `itemCount` and `cartTotal` are computed from the lines,
`banner` from the total. None of them can be written: there is no field to forget.

`cartView` reads four atoms with `get` and gathers them into what the page shows. Each `get` records a dependency: when
`cartLines` changes, the registry knows which atoms to compute again, and only those.

Adding a value to the page is one more derived atom. The writes do not change.
