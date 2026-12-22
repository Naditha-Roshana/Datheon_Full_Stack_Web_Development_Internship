import * as cart from './cart.js'
import { formatMoney } from './money.js'
import { safeImageUrl } from './security.js'

const ICON_TRASH =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

// A line is built from this fixed markup (no product data in it).
// The title, price and photo are added afterwards with textContent / setAttribute,
// so nothing saved in the cart can ever be treated as HTML.
const LINE_TEMPLATE = `
  <div class="line-media"></div>
  <div class="line-head">
    <p class="line-title"></p>
    <p class="line-price"></p>
    <button type="button" class="line-remove" data-action="remove">${ICON_TRASH}</button>
  </div>
  <div class="line-foot">
    <div class="qty" role="group">
      <button type="button" class="qty-button" data-action="dec" aria-label="">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <span class="qty-value"></span>
      <button type="button" class="qty-button" data-action="inc" aria-label="">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
    </div>
    <p class="line-total"></p>
  </div>
`

export function initCartView({ announce }) {
  const eyebrow = document.querySelector('#cart-eyebrow')
  const empty = document.querySelector('#cart-empty')
  const list = document.querySelector('#cart-items')
  const foot = document.querySelector('#cart-foot')
  const continueButton = document.querySelector('#cart-continue')

  const shipText = document.querySelector('#ship-text')
  const shipBar = document.querySelector('#ship-bar')
  const subtotalEl = document.querySelector('#t-subtotal')
  const shippingEl = document.querySelector('#t-shipping')
  const taxLabel = document.querySelector('#t-tax-label')
  const taxEl = document.querySelector('#t-tax')
  const totalEl = document.querySelector('#t-total')

  taxLabel.textContent = `Tax (${cart.PRICING.taxPercent}%)`

  const rows = new Map() // product id -> its <li>

  // ---------- One line ----------
  function createRow() {
    const row = document.createElement('li')
    row.className = 'line'
    row.innerHTML = LINE_TEMPLATE
    return row
  }

  function fillRow(row, item) {
    const title = item.title
    const q = (selector) => row.querySelector(selector)

    q('.line-title').textContent = title
    q('.line-price').textContent = `${formatMoney(item.priceCents)} each`
    q('.line-total').textContent = formatMoney(item.priceCents * item.quantity)
    q('.qty-value').textContent = String(item.quantity)

    q('.line-remove').setAttribute('aria-label', `Remove ${title} from cart`)
    q('.qty').setAttribute('aria-label', `Quantity of ${title}`)

    const dec = q('[data-action="dec"]')
    const inc = q('[data-action="inc"]')
    dec.setAttribute('aria-label', `Decrease quantity of ${title}`)
    inc.setAttribute('aria-label', `Increase quantity of ${title}`)
    // aria-disabled (not disabled) keeps the button focusable, so the keyboard never gets thrown out
    dec.setAttribute('aria-disabled', String(item.quantity <= 1))
    inc.setAttribute('aria-disabled', String(item.quantity >= cart.MAX_QUANTITY))

    // The photo is only added once, and dropped if it fails to load
    const media = q('.line-media')
    const imageUrl = safeImageUrl(item.image)
    if (imageUrl && !media.firstChild) {
      const img = document.createElement('img')
      img.alt = ''
      img.loading = 'lazy'
      img.decoding = 'async'
      img.referrerPolicy = 'no-referrer'
      img.addEventListener('error', () => img.remove())
      img.src = imageUrl
      media.append(img)
    }
  }

  // ---------- The whole drawer ----------
  function render() {
    const items = cart.getItems()
    const totals = cart.calculateTotal()
    const isEmpty = items.length === 0

    // Lines
    const wanted = new Set(items.map((item) => item.id))
    for (const [id, row] of rows) {
      if (!wanted.has(id)) {
        row.remove()
        rows.delete(id)
      }
    }
    for (const item of items) {
      let row = rows.get(item.id)
      if (!row) {
        row = createRow()
        rows.set(item.id, row)
      }
      fillRow(row, item)
    }

    // Keep the same order as the cart. Nothing is touched when the order is already right.
    const inOrder =
      list.children.length === items.length && items.every((item, i) => list.children[i] === rows.get(item.id))
    if (!inOrder) list.replaceChildren(...items.map((item) => rows.get(item.id)))

    // Empty or not
    empty.hidden = !isEmpty
    list.hidden = isEmpty
    foot.hidden = isEmpty
    eyebrow.textContent = isEmpty ? 'Your order' : `${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'}`

    // Totals
    subtotalEl.textContent = formatMoney(totals.subtotalCents)
    shippingEl.textContent = totals.shippingCents === 0 ? 'Free' : formatMoney(totals.shippingCents)
    taxEl.textContent = formatMoney(totals.taxCents)
    totalEl.textContent = formatMoney(totals.totalCents)

    // Free shipping hint and meter
    const free = totals.freeShippingGapCents === 0
    shipText.textContent = free
      ? 'Free shipping applied.'
      : `Add ${formatMoney(totals.freeShippingGapCents)} more for free shipping.`
    const progress = Math.min(1, totals.subtotalCents / cart.PRICING.freeShippingFromCents)
    shipBar.style.setProperty('--progress', String(free ? 1 : progress))
    shipBar.classList.toggle('is-full', free)
  }

  // ---------- Buttons ----------
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]')
    const row = button && button.closest('.line')
    if (!row) return

    // Find which product this line belongs to
    let id
    for (const [rowId, candidate] of rows) {
      if (candidate === row) id = rowId
    }
    const item = cart.getItems().find((line) => line.id === id)
    if (!item) return

    const action = button.dataset.action

    if (action === 'inc') {
      if (item.quantity >= cart.MAX_QUANTITY) {
        announce(`${item.title}: the most you can have is ${cart.MAX_QUANTITY}.`)
        return
      }
      cart.updateQuantity(id, item.quantity + 1)
      announce(`${item.title}: quantity ${item.quantity + 1}.`)
    } else if (action === 'dec') {
      if (item.quantity <= 1) {
        announce(`${item.title}: quantity is 1. Use Remove to take it out.`)
        return
      }
      cart.updateQuantity(id, item.quantity - 1)
      announce(`${item.title}: quantity ${item.quantity - 1}.`)
    } else if (action === 'remove') {
      removeLine(row, item)
    }
  })

  function removeLine(row, item) {
    // Where should the keyboard go once this line is gone? The next line, else the one before, else "Keep browsing".
    const sibling = row.nextElementSibling ?? row.previousElementSibling
    const nextFocus = sibling ? sibling.querySelector('.line-remove') : continueButton

    cart.removeFromCart(item.id)
    nextFocus.focus()

    const remaining = cart.getItems().length
    announce(`Removed ${item.title} from your cart.${remaining === 0 ? ' Your cart is empty.' : ''}`)
  }

  cart.subscribe(render)
  render()
}