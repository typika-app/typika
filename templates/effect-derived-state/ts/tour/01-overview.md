+++
id = "overview"
title = "A cart page"
file = "src/page/page.ts"
+++

Click **Run**: the preview shows the cart page of a tea shop. Add a mug, a kettle, change a quantity. The page shows
the lines, the number of items, the total, and a banner that says how far the cart is from free shipping.

The count, the total and the banner all follow from the lines. Each change of the lines must update all three, and the
page must render again with them.

The question this template answers is: **who keeps the values that follow from the state up to date?** In the base, the
methods that change the cart do it by hand. Here, they are derived: the code says how to compute them once, and the
registry recomputes them when the lines change.

`page.ts` is the same in both versions: it renders the view it receives and sends the clicks to the cart.
