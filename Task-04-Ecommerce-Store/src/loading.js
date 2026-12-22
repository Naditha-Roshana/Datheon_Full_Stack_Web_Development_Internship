// A small "loading" indicator for every request to the API.
// Wrap a request in withLoading() and the bar at the top and the "Loading…" pill show while it waits.
// If several requests run at the same time, the indicator stays until the last one is finished.

const MIN_VISIBLE_MS = 400 // so a very fast answer does not make it flash and vanish

const loader = document.querySelector('#loader')
const text = document.querySelector('#loader-text')

let pending = 0 // how many requests are waiting right now
let shownAt = 0
let hideTimer

function start(label) {
  pending += 1
  clearTimeout(hideTimer)
  text.textContent = label
  if (loader.hidden) {
    loader.hidden = false
    shownAt = Date.now()
  }
}

function stop() {
  pending = Math.max(0, pending - 1)
  if (pending > 0) return

  const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAt))
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => {
    if (pending === 0) loader.hidden = true
  }, wait)
}

// Runs task() (something that returns a promise) and shows the indicator until it settles,
// whether it succeeded or failed. The result, or the error, passes straight through.
export async function withLoading(task, label = 'Loading…') {
  start(label)
  try {
    return await task()
  } finally {
    stop()
  }
}