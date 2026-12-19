// Which products to show for the current search, category button and sort choice.
// Nothing here touches the page, so it is easy to test on its own.

const MAX_QUERY = 80

// "Café" -> "cafe". Accents and capital letters do not matter when searching.
const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// "Men's T-Shirt" -> ["men", "s", "t", "shirt"]
const wordsOf = (text) => plain(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

// The searchable words of a product are worked out once and remembered.
const remembered = new WeakMap()

function productWords(product) {
  let words = remembered.get(product)
  if (!words) {
    words = wordsOf(`${product.title} ${product.categoryLabel} ${product.category}`)
    remembered.set(product, words)
  }
  return words
}

// Every word typed must be the START of some word in the product's title or category.
// "lap" finds "Laptops" and "men" finds "Men's" but not "Women's".
function matchesSearch(product, queryWords) {
  const words = productWords(product)
  return queryWords.every((typed) => words.some((word) => word.startsWith(typed)))
}

// Products with the same value keep their original order (sorting is stable).
const SORTS = {
  'price-asc': (a, b) => a.priceCents - b.priceCents,
  'price-desc': (a, b) => b.priceCents - a.priceCents,
  rating: (a, b) => b.rate - a.rate || b.count - a.count,
}

// view = { category: 'all' | 'electronics' | 'jewelry' | 'clothing', query: 'text typed', sort: 'default' | ... }
// Returns a new list. The original list is never changed.
export function visibleProducts(products, { category = 'all', query = '', sort = 'default' }) {
  const queryWords = wordsOf(query.slice(0, MAX_QUERY))

  const list = products.filter(
    (product) => (category === 'all' || product.group === category) && matchesSearch(product, queryWords),
  )

  return Object.hasOwn(SORTS, sort) ? list.sort(SORTS[sort]) : list
}