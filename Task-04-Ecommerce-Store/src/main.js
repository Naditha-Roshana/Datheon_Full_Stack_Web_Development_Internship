import './style.css'
import { StoreError, fetchProducts } from './api.js'
import { renderProducts, showSkeletons } from './cards.js'
import { buildProducts } from './products.js'

// ---------- Page elements ----------
const catalog = document.querySelector('#catalog')
const grid = document.querySelector('#product-grid')
const resultCount = document.querySelector('#result-count')
const errorPanel = document.querySelector('#catalog-error')
const errorTitle = document.querySelector('#error-title')
const errorText = document.querySelector('#error-text')
const retryButton = document.querySelector('#retry')

const drawer = document.querySelector('#cart-drawer')
const overlay = document.querySelector('#overlay')
const cartButton = document.querySelector('#cart-button')
const closeButton = document.querySelector('#cart-close')
const continueButton = document.querySelector('#cart-continue')

// Everything behind the drawer. While the drawer is open these are "inert":
// the keyboard and screen readers can not reach them, so focus stays inside the drawer.
const pageParts = document.querySelectorAll('[data-page]')

// ---------- Catalog ----------
let products = [] // every product, cleaned and ready to show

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
  resultCount.textContent = ''
  errorPanel.hidden = false
}

async function loadCatalog() {
  errorPanel.hidden = true
  grid.hidden = false
  grid.setAttribute('aria-busy', 'true')
  resultCount.textContent = 'Loading catalog…'
  showSkeletons(grid)

  try {
    products = buildProducts(await fetchProducts())
    if (products.length === 0) throw new StoreError('empty')

    renderProducts(grid, products)
    resultCount.textContent = `${products.length} product${products.length === 1 ? '' : 's'}`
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

loadCatalog()

// ---------- Cart drawer ----------
function setDrawer(open) {
  drawer.classList.toggle('is-open', open)
  overlay.classList.toggle('is-open', open)
  document.body.classList.toggle('drawer-open', open)
  cartButton.setAttribute('aria-expanded', String(open))

  drawer.inert = !open
  for (const part of pageParts) part.inert = open

  // Move the keyboard into the drawer, and bring it back to the Cart button afterwards.
  if (open) closeButton.focus()
  else cartButton.focus()
}

cartButton.addEventListener('click', () => setDrawer(true))
closeButton.addEventListener('click', () => setDrawer(false))
continueButton.addEventListener('click', () => setDrawer(false))
overlay.addEventListener('click', () => setDrawer(false))

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false)
})