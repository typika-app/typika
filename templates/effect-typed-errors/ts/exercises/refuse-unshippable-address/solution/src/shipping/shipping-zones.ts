const SHIPPING_COUNTRIES: ReadonlySet<string> = new Set(['FR', 'BE', 'DE'])

export const shipsTo = (country: string): boolean => SHIPPING_COUNTRIES.has(country)
