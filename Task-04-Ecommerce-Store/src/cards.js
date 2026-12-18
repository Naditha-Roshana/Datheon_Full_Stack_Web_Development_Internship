// Builds the product cards. Text is always added with textContent,
// so nothing the API sends can ever be treated as HTML.

import { formatMoney } from './money.js'

const COUNT = new Intl.NumberFormat('en-US')

// One element with a class and optional text, for example el('p', 'price', '$10.99')
function el(tag, className, content) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (content !== undefined) element.textContent = content
  return element
}

// Five stars, filled up to the real rating, plus the number and how many people rated.
function rating(product) {
  const wrap = el('p', 'rating')

  if (product.count === 0) {
    wrap.append(el('span', 'rating-text', 'No ratings yet'))
    return wrap
  }

  const stars = el('span', 'stars')
  stars.style.setProperty('--fill', `${(product.rate / 5) * 100}%`)
  stars.setAttribute('aria-hidden', 'true')

  const numbers = el('span', 'rating-text', `${product.rate.toFixed(1)} (${COUNT.format(product.count)})`)
  numbers.setAttribute('aria-hidden', 'true')

  const spoken = el('span', 'sr-only', `Rated ${product.rate.toFixed(1)} out of 5 from ${COUNT.format(product.count)} reviews`)

  wrap.append(stars, numbers, spoken)
  return wrap
}

// The product photo. If it fails to load, a small "No image" label is shown instead.
function media(product, index) {
  const box = el('div', 'card-media')

  const fallback = () => {
    box.querySelector('img')?.remove()
    box.prepend(el('span', 'media-fallback', 'No image'))
  }

  if (product.image) {
    const image = new Image()
    image.alt = '' // the title right below already names the product
    image.decoding = 'async'
    image.loading = index < 4 ? 'eager' : 'lazy' // the first row is visible straight away
    image.addEventListener('error', fallback, { once: true })
    image.src = product.image
    box.append(image)
  } else {
    fallback()
  }

  if (product.badges.length > 0) {
    const badges = el('div', 'badges')
    badges.append(...product.badges.map((badge) => el('span', `badge badge-${badge.id}`, badge.label)))
    box.append(badges)
  }

  return box
}

export function productCard(product, index = 0) {
  const item = el('li', 'card product')
  item.dataset.id = product.id

  const title = el('h3', 'card-title', product.title)
  title.title = product.title // full text on hover, because long titles are cut to 2 lines

  // The button is wired up in Stage 5, using the data-add attribute.
  const button = el('button', 'btn btn-primary', 'Add to cart')
  button.type = 'button'
  button.dataset.add = product.id
  button.setAttribute('aria-label', `Add ${product.title} to cart`)

  const footer = el('div', 'card-foot')
  footer.append(el('p', 'price', formatMoney(product.priceCents)), button)

  const body = el('div', 'card-body')
  body.append(el('p', 'card-category', product.categoryLabel), title, rating(product), footer)

  item.append(media(product, index), body)
  return item
}

export function renderProducts(grid, products) {
  grid.replaceChildren(...products.map(productCard))
}

// Grey placeholder cards while the catalog loads
export function showSkeletons(grid, count = 8) {
  const cards = Array.from({ length: count }, () => {
    const item = el('li', 'card skeleton')
    item.setAttribute('aria-hidden', 'true')
    item.innerHTML = '<div class="card-media"></div><div class="line"></div><div class="line short"></div>'
    return item
  })
  grid.replaceChildren(...cards)
}