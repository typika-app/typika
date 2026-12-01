import type { FetchText } from './package-types.ts'

const CACHE_NAME = 'typika-package-types'
const PINNED_VERSION = /@\d+\.\d+\.\d+(?:-[\w.]+)?\//

const openCache = async () => {
  if (typeof caches === 'undefined') return undefined
  return caches.open(CACHE_NAME).catch(() => undefined)
}

export const cachedFetchText: FetchText = async (url) => {
  const cache = await openCache()
  const cached = await cache?.match(url)
  if (cached !== undefined) return cached.text()
  const response = await fetch(url)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  if (cache !== undefined && PINNED_VERSION.test(url)) await cache.put(url, response.clone()).catch(() => undefined)
  return response.text()
}
