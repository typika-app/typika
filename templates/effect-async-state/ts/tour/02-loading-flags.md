+++
id = "loading-flags"
title = "Three fields for one request"
+++

In the base, `OrderStatus` keeps the state of the request in three fields:

```ts
private async load(): Promise<void> {
  this.loading = true
  this.notify()
  try {
    const answer = await this.api.getOrder(this.orderId)
    if (answer.status === 200) {
      this.order = answer.order
      this.error = undefined
    } else {
      this.error = answer.status === 404 ? notFoundMessage(this.orderId) : SHOP_UNAVAILABLE_MESSAGE
    }
  } catch {
    this.error = SHOP_UNAVAILABLE_MESSAGE
  }
  this.loading = false
  this.notify()
}
```

Nothing ties them together. A failed refresh leaves the old `order` beside the new `error`, and `view()` decides which
one wins by the order of its `if`s. Two refreshes that overlap both write `order`: the one that answers last wins, even
when it is the older request.

The failures are strings by the time the page sees them: the code that loads has already decided how to say them.
