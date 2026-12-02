+++
id = "overview"
title = "An order that loads"
file = "src/page/page.ts"
+++

Click **Run**: the preview shows the status page of order `order-42`. It loads, then shows the stage of the order.
Click **Refresh** a few times: the order moves from placed to packed to shipped, and now and then the shop does not
answer.

Each request has three outcomes the page must show: still loading, an order, or a failure. A refresh adds a fourth
question: what does the page show while the next answer is on its way?

The question this template answers is: **how does the page know which state the request is in?** In the base, three
fields say it together, and the code that sets them must keep them in agreement. Here, the state of the request is one
value.
