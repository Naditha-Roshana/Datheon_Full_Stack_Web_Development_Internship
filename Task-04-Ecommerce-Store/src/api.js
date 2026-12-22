import { withLoading } from './loading.js'
// Talking to FakeStoreAPI. Every failure becomes a StoreError with a "kind",
// so the page can show a clear message instead of a blank screen.

const PRODUCTS_URL = 'https://fakestoreapi.com/products'
const TIMEOUT_MS = 10_000

// kind: 'network' | 'timeout' | 'rate-limit' | 'server' | 'bad-data' | 'empty'
export class StoreError extends Error {
  constructor(kind) {
    super(kind)
    this.name = 'StoreError'
    this.kind = kind
  }
}

const isTimeout = (error) => error?.name === 'TimeoutError'

// Returns the raw list from the API. It is checked and cleaned later, in products.js.
// The loading indicator shows for the whole wait: sending the request and reading the answer.
export function fetchProducts() {
  return withLoading(requestProducts, 'Loading products…')
}

async function requestProducts() {
  let response
  try {
    response = await fetch(PRODUCTS_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (error) {
    // No internet, blocked request, or no answer in time
    throw new StoreError(isTimeout(error) ? 'timeout' : 'network')
  }

  if (response.status === 429) throw new StoreError('rate-limit')
  if (!response.ok) throw new StoreError('server')

  let data
  try {
    data = await response.json()
  } catch (error) {
    // The 10 second limit also covers reading the body
    throw new StoreError(isTimeout(error) ? 'timeout' : 'bad-data')
  }

  if (!Array.isArray(data)) throw new StoreError('bad-data')
  return data
}