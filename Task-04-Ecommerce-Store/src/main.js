import { StoreError, fetchProducts } from './api.js'
import { productCard, showSkeletons } from './cards.js'
import * as cart from './cart.js'
import { initCartView } from './cart-view.js'
import { initCheckout } from './checkout.js'
import { visibleProducts } from './filters.js'
import { buildProducts } from './products.js'

// ---------- Page elements ----------
const catalog = document.querySelector('#catalog')
const grid = document.querySelector('#product-grid')
const resultCount = document.querySelector('#result-count')
const errorPanel = document.querySelector('#catalog-error')
const errorTitle = document.querySelector('#error-title')
const errorText = document.querySelector('#error-text')
const retryButton = document.querySelector('#retry')

const searchInput = document.querySelector('#search')
const filterBar = document.querySelector('.filters')
const chips = document.querySelectorAll('.chip')
const sortSelect = document.querySelector('#sort')
const noResults = document.querySelector('#no-results')
const noResultsText = document.querySelector('#no-results-text')
const clearButton = document.querySelector('#clear-filters')

const cartCount = document.querySelector('#cart-count')
const cartCountLabel = document.querySelector('#cart-count-label')
const cartStatus = document.querySelector('#cart-status')
const drawerStatus = document.querySelector('#drawer-status')

const drawer = document.querySelector('#cart-drawer')
const overlay = document.querySelector('#overlay')
const cartButton = document.querySelector('#cart-button')
const closeButton = document.querySelector('#cart-close')
const continueButton = document.querySelector('#cart-continue')
const checkoutButton = document.querySelector('#checkout-button')
const cartNotice = document.querySelector('#cart-notice')

// Everything behind the drawer. While the drawer is open these are "inert":
// the keyboard and screen readers can not reach them, so focus stays inside the drawer.
const pageParts = document.querySelectorAll('[data-page]')

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

// ---------- Catalog ----------
let products = [] // every product, cleaned and ready to show
let productsById = new Map()
let cards = new Map() // product id -> its card. Built once, then reused, so photos never reload.
let loaded = false

const ERRORS = {
  network: ['No connection', 'The store could not be reached. Check your internet connection and try again.'],
  timeout: ['Taking too long', 'FakeStoreAPI did not answer within 10 seconds. Try again in a moment.'],
  'rate-limit': ['Too many requests', 'FakeStoreAPI is busy right now. Wait a few seconds and try again.'],
  server: ['The store is having trouble', 'FakeStoreAPI sent back an error. Try again in a moment.'],
  'bad-data': ['Unexpected data', 'The store answered, but the products came in a format this page could not read.'],
  empty: ['Nothing to show', 'The store answered, but it had no products this page could display.'],
}

function showError(error) {
  // Anything we did not expect is treated like a server problem
  const [title, text] = ERRORS[error instanceof StoreError ? error.kind : 'server'] ?? ERRORS.server
  errorTitle.textContent = title
  errorText.textContent = text

  grid.replaceChildren()
  grid.hidden = true
  noResults.hidden = true
  resultCount.textContent = ''
  errorPanel.hidden = false
}

async function loadCatalog() {
  loaded = false
  errorPanel.hidden = true
  noResults.hidden = true
  grid.hidden = false
  grid.setAttribute('aria-busy', 'true')
  resultCount.textContent = 'Loading catalog…'
  showSkeletons(grid)

  try {
    products = buildProducts(await fetchProducts())
    if (products.length === 0) throw new StoreError('empty')

    productsById = new Map(products.map((product) => [product.id, product]))
    cards = new Map(products.map((product, index) => [product.id, productCard(product, index)]))
    loaded = true

    // Some browsers refill the search box and the sort menu after a reload, so read them again now
    view.query = searchInput.value
    view.sort = sortSelect.value

    render() // shows the products, using whatever search and filters are already chosen
    refreshCart() // prices in a saved cart may be out of date
  } catch (error) {
    showError(error)
  } finally {
    grid.setAttribute('aria-busy', 'false')
  }
}

retryButton.addEventListener('click', () => {
  catalog.focus({ preventScroll: true }) // the button is about to disappear, so keep the keyboard place
  loadCatalog()
})

// ---------- Search, categories and sorting ----------
const CATEGORY_NAMES = { all: 'All', electronics: 'Electronics', jewelry: 'Jewelry', clothing: 'Clothing' }

// What the visitor has chosen. It starts from the page itself, because some browsers
// remember what was typed in the box when the page is reloaded.
const view = { category: 'all', query: searchInput.value, sort: sortSelect.value }

function noResultsMessage() {
  const typed = view.query.trim()
  const place = view.category === 'all' ? '' : ` in ${CATEGORY_NAMES[view.category]}`
  if (typed) return `Nothing found for “${typed}”${place}. Check the spelling or try a shorter word.`
  return `There are no products${place} right now.`
}

function render() {
  const shown = visibleProducts(products, view)

  // The same card elements are moved around, not rebuilt
  grid.replaceChildren(...shown.map((product) => cards.get(product.id)))
  grid.hidden = shown.length === 0
  noResults.hidden = shown.length > 0
  if (shown.length === 0) noResultsText.textContent = noResultsMessage()

  const total = products.length
  if (shown.length === total) resultCount.textContent = `${total} product${total === 1 ? '' : 's'}`
  else resultCount.textContent = `${shown.length} of ${total} products`
}

// Called after every change. While the catalog is still loading, the choice is only remembered.
function update() {
  if (loaded) render()
}

function setCategory(category) {
  view.category = category
  for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.category === category))
  update()
}

filterBar.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip')
  if (chip) setCategory(chip.dataset.category)
})

searchInput.addEventListener('input', () => {
  view.query = searchInput.value
  update()
})

sortSelect.addEventListener('change', () => {
  view.sort = sortSelect.value
  update()
})

clearButton.addEventListener('click', () => {
  searchInput.value = ''
  view.query = ''
  setCategory('all')
  searchInput.focus() // the button disappears, so the keyboard goes back to the search box
})

// ---------- Cart ----------
// Screen readers hear this message. The text is cleared first so the same message can be heard twice.
// While the drawer is open the rest of the page is inert, so the message is written inside the drawer.
let announceTimer
function announce(message) {
  const region = drawer.classList.contains('is-open') ? drawerStatus : cartStatus
  clearTimeout(announceTimer)
  cartStatus.textContent = ''
  drawerStatus.textContent = ''
  announceTimer = setTimeout(() => {
    region.textContent = message
  }, 50)
}

// Draws the lines and totals inside the drawer
initCartView({ announce })

// The number on the Cart button in the header
let shownCount = -1

function renderBadge() {
  const { itemCount } = cart.calculateTotal()
  cartCount.textContent = itemCount > 99 ? '99+' : String(itemCount)
  cartCountLabel.textContent = itemCount === 1 ? 'item in cart' : 'items in cart'

  // A small pop when something is added (skipped for people who prefer less motion)
  if (shownCount !== -1 && itemCount > shownCount && !reducedMotion.matches) {
    cartCount.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], {
      duration: 300,
      easing: 'ease-out',
    })
  }
  shownCount = itemCount
}

cart.subscribe(renderBadge)
renderBadge()

// "Add to cart" turns into "Added ✓" for a moment
const FLASH_MS = 1400
const flashTimers = new WeakMap()

function flash(button, text) {
  clearTimeout(flashTimers.get(button))
  button.textContent = text
  button.classList.add('is-added')
  flashTimers.set(
    button,
    setTimeout(() => {
      button.textContent = 'Add to cart'
      button.classList.remove('is-added')
    }, FLASH_MS),
  )
}

// One listener for every card. The button says which product it belongs to (data-add).
grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add]')
  const product = button && productsById.get(Number(button.dataset.add))
  if (!product) return

  const { quantity, capped } = cart.addToCart(product)
  if (capped) {
    flash(button, 'Max in cart')
    announce(`${product.title}: you can have at most ${cart.MAX_QUANTITY} of one product in the cart.`)
  } else {
    flash(button, 'Added ✓')
    announce(`Added ${product.title} to your cart. ${quantity} in cart.`)
  }
})

// After the catalog loads, bring a saved cart up to date and say so if something changed
function refreshCart() {
  const { removed, priceChanges } = cart.syncWithCatalog(products)
  const notes = []
  if (removed.length === 1) notes.push('1 item in your cart is no longer sold and was removed.')
  if (removed.length > 1) notes.push(`${removed.length} items in your cart are no longer sold and were removed.`)
  if (priceChanges > 0) notes.push('Some prices in your cart were updated.')
    if (notes.length > 0) {
    announce(notes.join(' '))
    // Also written inside the cart, so sighted visitors see it too. It goes away once the cart has been looked at.
    cartNotice.textContent = notes.join(' ')
    cartNotice.hidden = false
  }
}

loadCatalog()

// While practising, the cart can be tried from the browser console: cart.addToCart(...), cart.calculateTotal()
if (import.meta.env.DEV) window.cart = cart

// ---------- Cart drawer ----------
// moveFocus: false is used when the drawer closes only to make room for the checkout window
if (!open) cartNotice.hidden = true // it has been seen
function setDrawer(open, { moveFocus = true } = {}) {
  drawer.classList.toggle('is-open', open)
  overlay.classList.toggle('is-open', open)
  document.body.classList.toggle('drawer-open', open)
  cartButton.setAttribute('aria-expanded', String(open))

  drawer.inert = !open
  for (const part of pageParts) part.inert = open

  // Move the keyboard into the drawer, and bring it back to the Cart button afterwards.
  if (moveFocus) {
    if (open) closeButton.focus()
    else cartButton.focus()
  }
}

cartButton.addEventListener('click', () => setDrawer(true))
closeButton.addEventListener('click', () => setDrawer(false))
continueButton.addEventListener('click', () => setDrawer(false))
overlay.addEventListener('click', () => setDrawer(false))

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false)
})

// ---------- Checkout ----------
const checkout = initCheckout({
  onBackToCart: () => setDrawer(true), // "Back to cart" / Esc: the drawer opens again
  onFinished: () => {
    setDrawer(false, { moveFocus: false })
    catalog.focus({ preventScroll: true }) // the order is done, so the keyboard goes back to the catalog
  },
})

checkoutButton.addEventListener('click', () => {
  if (cart.getItems().length === 0) return
  setDrawer(false, { moveFocus: false })
  checkout.open()
})

cartButton.addEventListener('click', () => setDrawer(true))
closeButton.addEventListener('click', () => setDrawer(false))
continueButton.addEventListener('click', () => setDrawer(false))
overlay.addEventListener('click', () => setDrawer(false))

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false)
})