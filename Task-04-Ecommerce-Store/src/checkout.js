// The pretend checkout: a form, a short "processing" pause and an order confirmation.
// Nothing is sent anywhere and nothing the visitor types is saved. Only the cart is cleared.

import * as cart from './cart.js'
import { formatMoney } from './money.js'

const PROCESSING_MS = 1200
const COOLDOWN_MS = 3000 // the shortest time allowed between two order attempts
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// name of the field -> [the message to show, a test that says the value is fine]
const RULES = {
  name: ['Enter your full name.', (v) => v.length >= 2],
  email: ['Enter a valid email address, like name@example.com.', (v) => v.length <= 254 && EMAIL.test(v)],
  address: ['Enter your street address.', (v) => v.length >= 5],
  city: ['Enter your city.', (v) => v.length >= 2],
}

// A demo order number such as DM-261220-7K3QX. The letters leave out look-alikes (0/O, 1/I).
const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
export function makeOrderNumber(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0')
  const day = `${two(now.getFullYear() % 100)}${two(now.getMonth() + 1)}${two(now.getDate())}`
  const bytes = crypto.getRandomValues(new Uint8Array(5))
  const code = Array.from(bytes, (byte) => LETTERS[byte % LETTERS.length]).join('')
  return `DM-${day}-${code}`
}

// One element with a class and text
function el(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

// The list of items and the totals, drawn into a container. Used twice: in the form and on the confirmation.
function renderSummary(container, items, totals) {
  const list = el('ul', 'sum-lines')
  for (const item of items) {
    const row = el('li')
    row.append(
      el('span', 'sum-name', `${item.quantity} × ${item.title}`),
      el('span', 'sum-amount', formatMoney(item.priceCents * item.quantity)),
    )
    list.append(row)
  }

  const rows = [
    ['Subtotal', formatMoney(totals.subtotalCents)],
    ['Shipping', totals.shippingCents === 0 ? 'Free' : formatMoney(totals.shippingCents)],
    [`Tax (${cart.PRICING.taxPercent}%)`, formatMoney(totals.taxCents)],
    ['Total', formatMoney(totals.totalCents)],
  ]
  const dl = el('dl', 'totals')
  rows.forEach(([label, value], index) => {
    const row = el('div', index === rows.length - 1 ? 'total' : '')
    row.append(el('dt', '', label), el('dd', '', value))
    dl.append(row)
  })

  container.replaceChildren(list, dl)
}

export function initCheckout({ onBackToCart, onFinished }) {
  const dialog = document.querySelector('#checkout')
  const title = document.querySelector('#co-title')
  const status = document.querySelector('#co-status')
  const closeButton = document.querySelector('#co-close')

  const formView = document.querySelector('#co-form-view')
  const form = document.querySelector('#co-form')
  const fieldset = document.querySelector('#co-fields')
  const summary = document.querySelector('#co-summary')
  const emptyNote = document.querySelector('#co-empty')
  const submit = document.querySelector('#co-submit')
  const submitLabel = document.querySelector('#co-submit-label')
  const backButton = document.querySelector('#co-back')
  const alertBox = document.querySelector('#co-alert')
  const trap = form.elements.company_url // the hidden field that only automatic form-fillers touch

  const doneView = document.querySelector('#co-done-view')
  const orderNumber = document.querySelector('#co-order-number')
  const doneEmail = document.querySelector('#co-done-email')
  const doneSummary = document.querySelector('#co-done-summary')
  const doneButton = document.querySelector('#co-done')

  const inputs = Object.fromEntries(Object.keys(RULES).map((name) => [name, form.elements[name]]))
  const errors = Object.fromEntries(Object.keys(RULES).map((name) => [name, document.querySelector(`#co-${name}-error`)]))

  let processing = null // the timer while the order is being "placed"
  let finished = false // true once the confirmation is on screen
  let lastAttemptAt = -Infinity // when the last order attempt started

  // ---------- Messages ----------
  // Screen readers hear this. It lives inside the dialog, because the page behind a modal dialog is not read.
  function say(message) {
    status.textContent = ''
    setTimeout(() => {
      status.textContent = message
    }, 50)
  }

  // A message everybody can see (and screen readers hear too)
  function showAlert(message) {
    alertBox.textContent = message
    alertBox.hidden = false
    say(message)
  }

  function hideAlert() {
    alertBox.hidden = true
    alertBox.textContent = ''
  }

  // ---------- Order summary inside the form ----------
  function renderForm() {
    if (finished) return
    const items = cart.getItems()
    const totals = cart.calculateTotal()
    const isEmpty = items.length === 0

    emptyNote.hidden = !isEmpty
    summary.hidden = isEmpty
    if (!isEmpty) renderSummary(summary, items, totals)

    submit.setAttribute('aria-disabled', String(isEmpty))
    submitLabel.textContent = isEmpty ? 'Cart is empty' : `Place demo order · ${formatMoney(totals.totalCents)}`
  }

  cart.subscribe(() => {
    if (dialog.open) renderForm()
  })

  // ---------- Checking the fields ----------
  function showError(name, message) {
    const input = inputs[name]
    errors[name].textContent = message
    errors[name].hidden = false
    input.setAttribute('aria-invalid', 'true')
  }

  function clearError(name) {
    errors[name].hidden = true
    errors[name].textContent = ''
    inputs[name].removeAttribute('aria-invalid')
  }

  function validate() {
    const bad = []
    for (const [name, [message, isValid]] of Object.entries(RULES)) {
      inputs[name].value = inputs[name].value.trim()
      if (isValid(inputs[name].value)) clearError(name)
      else {
        showError(name, message)
        bad.push(name)
      }
    }
    return bad
  }

  // Fix a mistake and its message goes away
  form.addEventListener('input', (event) => {
    const name = event.target.name
    if (name in RULES && event.target.hasAttribute('aria-invalid') && RULES[name][1](event.target.value.trim())) {
      clearError(name)
    }
  })

  // ---------- Opening and closing ----------
  function open() {
    finished = false
    formView.hidden = false
    doneView.hidden = true
    closeButton.hidden = false
    title.textContent = 'Checkout'
    document.querySelector('#co-eyebrow').textContent = 'Demo checkout'
    status.textContent = ''
    hideAlert()
    renderForm()

    document.body.classList.add('modal-open')
    dialog.showModal()
    title.focus() // the heading is read first, and the on-screen keyboard on phones stays closed
  }

  function close() {
    if (dialog.open) dialog.close()
    document.body.classList.remove('modal-open')
  }

  function backToCart() {
    if (processing) return
    close()
    onBackToCart()
  }

  closeButton.addEventListener('click', backToCart)
  backButton.addEventListener('click', backToCart)

  // Esc: go back to the cart, or finish if the order is already confirmed
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault() // we close it ourselves, so the focus goes where we want
    if (processing) return
    if (finished) finish()
    else backToCart()
  })

  // Clicking the dark area outside the box closes it too (only before the order is placed)
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && !processing && !finished) backToCart()
  })

  function finish() {
    close()
    onFinished()
  }
  doneButton.addEventListener('click', finish)

  // ---------- Placing the order ----------
  function setProcessing(on) {
    fieldset.disabled = on
    form.setAttribute('aria-busy', String(on))
    closeButton.disabled = on
    backButton.disabled = on
    submit.classList.toggle('is-busy', on)
    submit.disabled = on
    submitLabel.textContent = on ? 'Placing your order…' : submitLabel.textContent
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (processing || finished) return

    hideAlert()

    // Real people never see the hidden field. If it has something in it, a program filled the form in.
    if (trap.value !== '') {
      showAlert('We could not place this order. Please reload the page and try again.')
      return
    }

    if (cart.getItems().length === 0) {
      showAlert('Your cart is empty. Close this window and add something first.')
      return
    }

    const bad = validate()
    if (bad.length > 0) {
      inputs[bad[0]].focus()
      say(bad.length === 1 ? 'There is 1 problem to fix.' : `There are ${bad.length} problems to fix.`)
      return
    }

    // Orders can not be placed in quick succession
    const waitMs = COOLDOWN_MS - (Date.now() - lastAttemptAt)
    if (waitMs > 0) {
      const seconds = Math.ceil(waitMs / 1000)
      showAlert(`Please wait ${seconds} second${seconds === 1 ? '' : 's'} before trying again.`)
      return
    }
    lastAttemptAt = Date.now()

    // What the visitor is paying for right now
    const itemsAtSubmit = cart.getItems()
    const totalsAtSubmit = cart.calculateTotal()
    const fingerprint = JSON.stringify(itemsAtSubmit)
    const email = inputs.email.value

    setProcessing(true)
    title.focus()
    say('Placing your order…')

    processing = setTimeout(() => {
      processing = null

      // The cart can change in another tab while we wait. Never confirm something different from what was on screen.
      if (JSON.stringify(cart.getItems()) !== fingerprint) {
        setProcessing(false)
        renderForm()
        submit.focus()
        say('Your cart changed in another tab, so the order was not placed. Check the summary and try again.')
        return
      }

      const number = makeOrderNumber()
      cart.clearCart()
      showConfirmation(number, email, itemsAtSubmit, totalsAtSubmit)
    }, PROCESSING_MS)
  })

  // A button that only looks disabled (aria-disabled) must not submit
  submit.addEventListener('click', (event) => {
    if (submit.getAttribute('aria-disabled') === 'true') {
      event.preventDefault()
      say('Your cart is empty. Close this window and add something first.')
    }
  })

  function showConfirmation(number, email, items, totals) {
    finished = true
    setProcessing(false)
    form.reset()

    orderNumber.textContent = number
    doneEmail.textContent = email
    renderSummary(doneSummary, items, totals)

    formView.hidden = true
    doneView.hidden = false
    closeButton.hidden = true
    title.textContent = 'Order placed'
    document.querySelector('#co-eyebrow').textContent = 'Demo order'
    title.focus()
    say(`Order placed. Your demo order number is ${number}.`)
  }

  return { open }
}