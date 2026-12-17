import './style.css'

// ---------- Page elements ----------
const grid = document.querySelector('#product-grid')
const drawer = document.querySelector('#cart-drawer')
const overlay = document.querySelector('#overlay')
const cartButton = document.querySelector('#cart-button')
const closeButton = document.querySelector('#cart-close')
const continueButton = document.querySelector('#cart-continue')

// Everything behind the drawer. While the drawer is open these are "inert":
// the keyboard and screen readers can not reach them, so focus stays inside the drawer.
const pageParts = document.querySelectorAll('[data-page]')

// ---------- Placeholder cards (Stage 3 replaces these with real products) ----------
function skeletonCard() {
  const item = document.createElement('li')
  item.className = 'card skeleton'
  item.setAttribute('aria-hidden', 'true')
  item.innerHTML = '<div class="card-media"></div><div class="line"></div><div class="line short"></div>'
  return item
}

grid.append(...Array.from({ length: 8 }, skeletonCard))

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