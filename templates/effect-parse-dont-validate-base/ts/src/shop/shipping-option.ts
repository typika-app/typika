export const SHIPPING_OPTIONS = ['standard', 'express', 'pickup'] as const

export type ShippingOption = (typeof SHIPPING_OPTIONS)[number]
