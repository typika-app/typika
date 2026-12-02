+++
id = "source-atom"
title = "One atom for the state"
file = "src/cart/cart-atoms.ts"
region = "source-atom"
+++

The lines are the only state of the cart. `Atom.make` declares them, with their initial value, an empty list.

An atom does not hold its value: it describes it. The value lives in a registry, so two registries, two tests for
instance, each have their own cart from the same atoms.

`Atom.keepAlive` keeps the value in the registry when nothing reads it. Without it, a registry drops the value of an
atom that has no subscriber, which suits a value it can compute again, not a cart.
