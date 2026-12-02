export const ada = { name: 'Ada', email: 'ada@example.com', tier: 'regular' }

export const requestOf = (overrides: Readonly<Record<string, unknown>> = {}): unknown =>
  JSON.parse(
    JSON.stringify({
      customer: ada,
      lines: [{ sku: 'MUG-01', unitPrice: '12.50', quantity: 2 }],
      shipping: 'standard',
      ...overrides,
    })
  )
