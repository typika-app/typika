+++
id = "test-clock"
title = "Tests that move time"
file = "tests/run-with-test-clock.ts"
also = ["tests/checkout.test.ts"]
+++

Effect never reads the time of your computer directly: `sleep`, `timeout` and schedules ask a `Clock` service.
`TestClock.layer()` provides one that stands still until a test moves it.

`runWithTestClock` starts the checkout in a fiber, moves the clock one minute ahead with `TestClock.adjust`, and waits
for the result. Every delay inside that minute happens in order, at once. The scripted gateway reads the same clock, so
the tests can check when each attempt happened: `[0, 100, 300, 700]`, and `[0, 1100]` for a call that never answers.

The four tests of the base took about three seconds and could only count attempts. These take a few milliseconds and
check the delays to the millisecond. A slower policy costs nothing more to test.
