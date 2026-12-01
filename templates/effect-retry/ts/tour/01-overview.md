+++
id = "overview"
title = "A provider that fails now and then"
file = "src/main.ts"
+++

The checkout charges each order through a payment provider, and the provider is not always there. Click **Run**: the
first order meets two `503`s, then goes through after about 300 ms. The second one gets no answer at all, then three
`503`s, and the checkout gives up after four attempts with its own `503`.

Retrying is the right answer to a failure that may pass: wait a little, try again, wait a little longer. Waiting forever
is not, so each call also needs a time limit.

The question this template answers is: **how do you write a retry policy that reads as a policy, and test it without
waiting?** In the base, the policy is a loop around the call. Here, it is a value you can read, change and run against
a clock that tests control.

In the next steps you will see the hand-written loop, the schedule, the timeout and the test clock.
