Make `AuditLog` and the clock services. The layer of the audit log can itself require the clock, and `Layer.provide`
gives it one: the checkout only sees `AuditLog` in the type of `placeOrder`.
