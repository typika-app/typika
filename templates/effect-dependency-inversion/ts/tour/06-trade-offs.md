+++
id = "trade-offs"
title = "When a constructor is enough"
+++

For two dependencies, constructor injection is as short, and every TypeScript developer reads it. Services and layers
pay off when the graph grows: dependencies that need their own dependencies, functions deep in the call chain that
need one more service, tests that replace a single piece. They also bring a vocabulary to learn, and every function on
the path returns an `Effect`.

Do not make everything a service. A pure function, like the one that formats money, is imported and called. A service
is for what crosses a boundary (network, disk, clock) or what a test must replace.

A requirement that reaches the top of the program is not a mistake: it says what the program needs. The mistake is to
provide layers in many places, which hides which implementation runs. Keep one composition root.

Related concepts:

- [`dependency-inversion-ts`](typika:dependency-inversion-ts): the same principle with interfaces and constructors.
- [`hexagonal-ts`](typika:hexagonal-ts): the principle at the scale of an application.
