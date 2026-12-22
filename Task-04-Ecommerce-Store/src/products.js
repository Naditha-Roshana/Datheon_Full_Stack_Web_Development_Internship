// Turns the raw API list into clean products the page can trust.
// Nothing here touches the page, so it is easy to test on its own.

import { toCents } from './money.js'
import { safeImageUrl } from './security.js'

// FakeStoreAPI spells it "jewelery". Our filter button and label say "Jewelry".
// "group" is what the category buttons filter by (men's and women's clothing share one button).
const CATEGORIES = {
  electronics: { group: 'electronics', label: 'Electronics' },
  jewelery: { group: 'jewelry', label: 'Jewelry' },
  "men's clothing": { group: 'clothing', label: "Men's clothing" },
  "women's clothing": { group: 'clothing', label: "Women's clothing" },
}

// ---------- Badges ----------
// The API has no "sale" or "new" data, so badges come only from the real rating numbers.
const TOP_RATED_MIN = 4.5 // stars
const TOP_RATED_MIN_REVIEWS = 100 // a great score from a handful of people is not trusted

const BADGES = {
  topRated: { id: 'top-rated', label: 'Top rated' },
  mostReviewed: { id: 'most-reviewed', label: 'Most reviewed' },
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// One raw product -> a clean product, or null if it can not be shown safely.
function normalize(raw) {
  if (!raw || typeof raw !== 'object') return null

  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  const validPrice = Number.isFinite(raw.price) && raw.price >= 0
  if (!Number.isFinite(raw.id) || title === '' || !validPrice) return null

  const known = CATEGORIES[raw.category]
  const category = typeof raw.category === 'string' ? raw.category : ''

  // The documented shape is { rate, count }. A plain number is accepted too.
  const rating = raw.rating
  const rawRate = typeof rating === 'number' ? rating : rating?.rate
  const rawCount = rating?.count

  return {
    id: raw.id,
    title,
    description: typeof raw.description === 'string' ? raw.description : '',
    category,
    group: known?.group ?? 'other',
    categoryLabel: known?.label ?? (category.charAt(0).toUpperCase() + category.slice(1) || 'Other'),
    priceCents: toCents(raw.price),
    // Only secure image links are used
    // Only https images from FakeStoreAPI itself are used
    image: safeImageUrl(raw.image),
    rate: Number.isFinite(rawRate) ? clamp(rawRate, 0, 5) : 0,
    count: Number.isFinite(rawCount) && rawCount > 0 ? Math.round(rawCount) : 0,
    badges: [],
  }
}

function addBadges(products) {
  // The single product with the most reviews in the whole catalog
  let mostReviewed = null
  for (const product of products) {
    if (product.count > (mostReviewed?.count ?? 0)) mostReviewed = product
  }

  return products.map((product) => {
    const badges = []
    if (product.rate >= TOP_RATED_MIN && product.count >= TOP_RATED_MIN_REVIEWS) badges.push(BADGES.topRated)
    if (product === mostReviewed) badges.push(BADGES.mostReviewed)
    return { ...product, badges }
  })
}

// Raw API list -> clean list. Broken items and repeated ids are dropped.
export function buildProducts(rawList) {
  const seen = new Set()
  const clean = []

  for (const raw of rawList) {
    const product = normalize(raw)
    if (!product || seen.has(product.id)) continue
    seen.add(product.id)
    clean.push(product)
  }

  if (clean.length < rawList.length) {
    console.warn(`${rawList.length - clean.length} product(s) from the API were skipped (missing data or repeated id).`)
  }
  return addBadges(clean)
}