// The shopping cart: what is in it, what it costs, and remembering it between visits.
// The cart lives here and nowhere else. The page just asks it questions and listens for changes.

const STORAGE_KEY = 'datheon-market:cart'

export const MAX_QUANTITY = 10 // most of one product in the cart
const MAX_LINES = 100 // most different products accepted from saved data

// Demo prices. FakeStoreAPI has no tax or shipping data, so these are our own simple rules.
//   tax: a percentage of the subtotal
//   shipping: a flat fee, free once the subtotal reaches the free-shipping amount
export const PRICING = {
  taxPercent: 8,
  shippingCents: 599, // $5.99
  freeShippingFromCents: 10_000, // $100.00
}

// ---------- Saved cart ----------
// Each line: { id, title, priceCents, image, quantity }
// The title, price and photo are saved too, so the cart still makes sense if the store is unreachable.

// Saved text can be edited by hand or damaged, so every line is checked like any other input.
function cleanLine(entry) {
  if (!entry || typeof entry !== 'object') return null

  const { id, title, priceCents, image, quantity } = entry
  const valid =
    Number.isFinite(id) &&
    typeof title === 'string' &&
    title.trim() !== '' &&
    Number.isInteger(priceCents) &&
    priceCents >= 0 &&
    priceCents <= 100_000_000 &&
    Number.isInteger(quantity) &&
    quantity >= 1
  if (!valid) return null

  return {
    id,
    title: title.slice(0, 200),
    priceCents,
    image: typeof image === 'string' && image.startsWith('https://') ? image : '',
    quantity: Math.min(quantity, MAX_QUANTITY),
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []

    const seen = new Set()
    const lines = []
    for (const entry of saved.slice(0, MAX_LINES)) {
      const line = cleanLine(entry)
      if (!line || seen.has(line.id)) continue
      seen.add(line.id)
      lines.push(line)
    }
    return lines
  } catch {
    return [] // nothing saved, damaged, or storage blocked
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  } catch {
    // Not saved this time (private window, storage full). The cart still works until the page closes.
  }
}

// ---------- State ----------
let lines = load()
const listeners = new Set()

function notify() {
  for (const listener of listeners) listener()
}

// Every change goes through here: save it, then tell the page.
function commit(next) {
  lines = next
  save()
  notify()
}

// Call listener() after every change. Returns a function that stops listening.
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// A copy, so nobody can change the cart by accident
export function getItems() {
  return lines.map((line) => ({ ...line }))
}

// ---------- Cart actions ----------

// Adds one more of a product (or "amount" more). Returns { quantity, capped }.
// capped is true when the limit stopped the product from being added.
export function addToCart(product, amount = 1) {
  const extra = Number.isInteger(amount) && amount > 0 ? amount : 1
  const existing = lines.find((line) => line.id === product.id)

  const wanted = (existing?.quantity ?? 0) + extra
  const quantity = Math.min(MAX_QUANTITY, wanted)
  const capped = wanted > MAX_QUANTITY

  if (existing) {
    if (quantity !== existing.quantity) {
      commit(lines.map((line) => (line === existing ? { ...line, quantity } : line)))
    }
  } else {
    const line = {
      id: product.id,
      title: product.title,
      priceCents: product.priceCents,
      image: product.image,
      quantity,
    }
    commit([...lines, line])
  }

  return { quantity, capped }
}

// Takes a product out of the cart. Returns true if it was there.
export function removeFromCart(id) {
  if (!lines.some((line) => line.id === id)) return false
  commit(lines.filter((line) => line.id !== id))
  return true
}

// Sets the quantity. Zero or less removes the product, and the limit is MAX_QUANTITY.
// Returns the new quantity (0 if removed), or null if the product is not in the cart or the number is not valid.
export function updateQuantity(id, quantity) {
  const existing = lines.find((line) => line.id === id)
  if (!existing || !Number.isFinite(quantity)) return null

  const next = Math.min(MAX_QUANTITY, Math.floor(quantity))
  if (next <= 0) {
    removeFromCart(id)
    return 0
  }
  if (next !== existing.quantity) {
    commit(lines.map((line) => (line === existing ? { ...line, quantity: next } : line)))
  }
  return next
}

export function clearCart() {
  if (lines.length > 0) commit([])
}

// ---------- Totals ----------
// All money is in whole cents. Tax is rounded to the nearest cent.
export function calculateTotal(items = lines) {
  const itemCount = items.reduce((sum, line) => sum + line.quantity, 0)
  const subtotalCents = items.reduce((sum, line) => sum + line.priceCents * line.quantity, 0)

  const shippingCents =
    itemCount === 0 || subtotalCents >= PRICING.freeShippingFromCents ? 0 : PRICING.shippingCents
  const taxCents = Math.round((subtotalCents * PRICING.taxPercent) / 100)

  return {
    itemCount,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: subtotalCents + shippingCents + taxCents,
    // How much more to spend for free shipping (0 when it is already free, or the cart is empty)
    freeShippingGapCents: shippingCents === 0 ? 0 : PRICING.freeShippingFromCents - subtotalCents,
  }
}

// ---------- Keeping the cart in step with the store ----------
// Called once the catalog has loaded: prices, names and photos are refreshed from it,
// and products the store no longer sells are removed.
// Returns { removed: [titles], priceChanges: number }
export function syncWithCatalog(products) {
  const byId = new Map(products.map((product) => [product.id, product]))
  const removed = []
  let priceChanges = 0

  const next = []
  for (const line of lines) {
    const product = byId.get(line.id)
    if (!product) {
      removed.push(line.title)
      continue
    }
    if (product.priceCents !== line.priceCents) priceChanges += 1
    next.push({ ...line, title: product.title, priceCents: product.priceCents, image: product.image })
  }

  if (JSON.stringify(next) !== JSON.stringify(lines)) commit(next)
  return { removed, priceChanges }
}

// ---------- Other tabs ----------
// If the cart is changed in another tab of this store, follow along.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      lines = load()
      notify()
    }
  })
}