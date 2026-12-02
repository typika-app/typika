+++
id = "stored-totals"
title = "Totals stored by hand"
+++

In the base, `Cart` keeps every value in a field:

```ts
add(sku: string): void {
  const product = productOf(sku)
  this.lines = addProduct(this.lines, product)
  this.itemCount += 1
  this.total = addMoney(this.total, product.price)
  this.banner = shippingBanner(this.total)
  this.notify()
}
```

`setQuantity` and `remove` repeat the same four lines, each with its own arithmetic. They work, and the tests pass.
But every new value on the page is a field to update in every method, and every new method must update every field.
Forget one, and the page shows a total that no longer matches its lines, until the next change happens to fix it.

`notify()` is the other half: an observer written by hand. Forget it, and the page does not render at all.
