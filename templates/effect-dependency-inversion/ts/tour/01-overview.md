+++
id = "overview"
title = "Who provides the mailer?"
file = "src/main.ts"
+++

When a customer places an order, the shop saves it and emails a confirmation. Click **Run**: the SMTP mailer prints the
two confirmations it would send.

This is the shop of `dependency-inversion-ts`, and the principle has not changed: the checkout owns the abstractions it
needs, and the infrastructure implements them. What changes is how the dependencies reach the code that uses them.

The question this template answers is: **can the type of a function say what it needs to run, and can the compiler
check that it gets it?** With Effect, it can. A dependency is a service, the functions that use it list it in their
type, and a layer provides it.

In the next steps you will see the requirements in a type, the services, the layers that implement them, and the one
place where they are provided.
