+++
id = "trade-offs"
title = "What Effect adds, and what it costs"
+++

Effect checks what `hexagonal-ts` left to discipline. A use case that needs a new port says so in its type, and the
wiring stops compiling until a layer provides it. Errors are part of each signature, from the domain to the status
code. The price is a second way to write code, and every function on the path returns an `Effect`.

`HttpApi` and the `http` modules are marked unstable in `effect@4.1.7`: their API may change in a minor version, and
this template pins the version for that reason. A plain handler that calls the use cases with `Effect.runPromise` is a
fine driving adapter too.

The hexagon itself costs the same as before: a domain, ports, use cases and an adapter per technology. For a CRUD
screen with no rule beyond "save what was typed", it is ceremony.

Related concepts:

- [`hexagonal-ts`](typika:hexagonal-ts): the same architecture with interfaces and classes.
- [`effect-dependency-inversion-ts`](typika:effect-dependency-inversion-ts): services and layers on a smaller example.
