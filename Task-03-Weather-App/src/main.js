import './style.css'
import { WeatherError, searchWeather, suggestCities } from './api.js'
import { renderCard, setSky, setUnits } from './card.js'
import { loadPlace, loadUnits, savePlace, saveUnits } from './storage.js'
import { UNITS, placeDetail, placeName } from './weather.js'

// ---------- Page elements ----------
const form = document.querySelector('#search-form')
const cityInput = document.querySelector('#city')
const searchButton = form.querySelector('.btn')
const searchError = document.querySelector('#search-error')
const suggestionList = document.querySelector('#suggestions')
const status = document.querySelector('#status')
const output = document.querySelector('#output')
const errorTitle = document.querySelector('#error-title')
const errorText = document.querySelector('#error-text')

const panels = ['state-idle', 'state-loading', 'state-error', 'state-result'].map((id) =>
  document.getElementById(id),
)

// What the visitor reads for each kind of problem.
const ERRORS = {
  'not-found': {
    title: 'City not found',
    text: 'Check the spelling, or add a country code, for example Paris,FR.',
  },
  'invalid-key': {
    title: 'API key rejected',
    text: 'OpenWeather did not accept the key. A new key can take up to 2 hours to start working. Also check the value in .env.local.',
  },
  'missing-key': {
    title: 'API key missing',
    text: 'Add VITE_OWM_API_KEY to your .env.local file, then restart the dev server.',
  },
  'rate-limit': {
    title: 'Too many requests',
    text: 'The free plan allows 60 requests per minute. Wait a minute and try again.',
  },
  network: {
    title: 'No connection',
    text: 'The weather service could not be reached. Check your internet connection and try again.',
  },
  timeout: {
    title: 'Request timed out',
    text: 'The weather service took too long to answer. Please try again.',
  },
  server: {
    title: 'Weather service problem',
    text: 'The weather service sent an unexpected answer. Please try again later.',
  },
}

let busy = false

// ---------- Showing the right panel ----------
function showPanel(id) {
  for (const panel of panels) panel.hidden = panel.id !== id
}

function setBusy(isBusy) {
  busy = isBusy
  searchButton.disabled = isBusy
  searchButton.textContent = isBusy ? 'Searching...' : 'Search'
  output.setAttribute('aria-busy', String(isBusy))
}

function showSearchError(message) {
  searchError.textContent = message
  cityInput.setAttribute('aria-invalid', 'true')
  cityInput.focus()
}

function clearSearchError() {
  searchError.textContent = ''
  cityInput.removeAttribute('aria-invalid')
}

function showError(error) {
  // Anything that is not a WeatherError is a bug in this code, so log it for the developer.
  if (!(error instanceof WeatherError)) console.error(error)
  const kind = error instanceof WeatherError ? error.kind : 'server'
  const { title, text } = ERRORS[kind]

  errorTitle.textContent = title
  errorText.textContent = text
  status.textContent = `${title}. ${text}`
  setSky('idle') // a failed search should not keep the old city's sky
  showPanel('state-error')
}

// Fills the weather card, changes the sky and tells screen readers what changed.
function showResult(result) {
  const { name, summary } = renderCard(result)
  status.textContent = `Showing weather for ${name}. ${summary}.`
  showPanel('state-result')
  savePlace(result.place) // so the next visit starts with this city
}

// ---------- City suggestions ----------
const MIN_CHARS = 3 // the suggestion service matches the start of a name from 3 letters
const DEBOUNCE_MS = 300 // wait for a short pause in typing before asking

let suggestions = [] // the places currently listed
let activeIndex = -1 // the highlighted suggestion, -1 means none
let suggestTimer = 0
let suggestRequest = null // lets us cancel the request that is still running
const suggestionCache = new Map() // typed text -> places, so repeating a search costs nothing

function closeSuggestions() {
  suggestions = []
  activeIndex = -1
  suggestionList.replaceChildren()
  suggestionList.hidden = true
  cityInput.setAttribute('aria-expanded', 'false')
  cityInput.removeAttribute('aria-activedescendant')
}

// Stop the timer and any request still on its way, then hide the list.
function cancelSuggestions() {
  clearTimeout(suggestTimer)
  suggestRequest?.abort()
  suggestRequest = null
  closeSuggestions()
}

function setActive(index) {
  activeIndex = index
  suggestionList.querySelectorAll('[role="option"]').forEach((option, i) => {
    option.setAttribute('aria-selected', String(i === index))
  })

  if (index < 0) {
    cityInput.removeAttribute('aria-activedescendant')
    return
  }
  const option = suggestionList.children[index]
  cityInput.setAttribute('aria-activedescendant', option.id)
  option.scrollIntoView({ block: 'nearest' })
}

function showSuggestions(places) {
  if (places.length === 0) {
    closeSuggestions()
    status.textContent = 'No suggestions. Press Search to try the exact name.'
    return
  }

  suggestions = places
  activeIndex = -1
  suggestionList.replaceChildren(
    ...places.map((place, i) => {
      const item = document.createElement('li')
      item.id = `suggestion-${i}`
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', 'false')
      item.dataset.index = String(i)

      const name = document.createElement('span')
      name.className = 's-name'
      name.textContent = place.name
      item.append(name)

      const detail = placeDetail(place)
      if (detail) {
        const small = document.createElement('span')
        small.className = 's-detail'
        small.textContent = detail
        item.append(small)
      }
      return item
    }),
  )
  suggestionList.hidden = false
  cityInput.setAttribute('aria-expanded', 'true')
  status.textContent = `${places.length} suggestions. Use the up and down arrow keys, then Enter.`
}

async function loadSuggestions(text) {
  const key = text.toLowerCase()
  let places = suggestionCache.get(key)

  if (!places) {
    const request = new AbortController()
    suggestRequest = request
    try {
      places = await suggestCities(text, request.signal)
    } catch (error) {
      // Suggestions are a bonus: if they fail, the visitor can still type a city and press Search.
      if (error.name !== 'AbortError' && !(error instanceof WeatherError)) console.error(error)
      return
    }
    if (request.signal.aborted) return
    suggestionCache.set(key, places)
  }

  // The visitor may have clicked away while we waited.
  if (document.activeElement === cityInput) showSuggestions(places)
}

function scheduleSuggestions() {
  cancelSuggestions()
  const text = cityInput.value.trim().replace(/\s+/g, ' ')
  if (text.length < MIN_CHARS) return
  suggestTimer = setTimeout(() => loadSuggestions(text), DEBOUNCE_MS)
}

// ---------- Searching ----------
// "target" is typed text, or a place the visitor chose from the suggestions.
async function runSearch(target, label) {
  clearSearchError()
  cancelSuggestions()
  setBusy(true)
  showPanel('state-loading')
  status.textContent = `Loading weather for ${label}...`

  try {
    showResult(await searchWeather(target))
  } catch (error) {
    showError(error)
  } finally {
    setBusy(false)
  }
}

function chooseSuggestion(place) {
  if (busy) return
  const name = placeName(place)
  cityInput.value = [place.name, placeDetail(place)].filter(Boolean).join(', ')
  runSearch(place, name)
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (busy) return

  // Enter on a highlighted suggestion chooses it.
  if (activeIndex >= 0) {
    chooseSuggestion(suggestions[activeIndex])
    return
  }

  const city = cityInput.value.trim().replace(/\s+/g, ' ')
  if (!city) {
    showSearchError('Please enter a city name.')
    return
  }
  runSearch(city, city)
})

// ---------- Input events ----------
cityInput.addEventListener('input', () => {
  clearSearchError()
  scheduleSuggestions()
})

cityInput.addEventListener('keydown', (event) => {
  if (suggestionList.hidden) return
  const count = suggestions.length

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    setActive((activeIndex + 1) % count)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    setActive(activeIndex < 0 ? count - 1 : (activeIndex - 1 + count) % count)
  } else if (event.key === 'Escape') {
    event.preventDefault() // also stops the browser clearing the search box
    closeSuggestions()
  }
})

// Leaving the box (Tab, or a click elsewhere) closes the list.
cityInput.addEventListener('blur', cancelSuggestions)

// Clicking a suggestion must not take the focus away from the box, or the list would close first.
suggestionList.addEventListener('mousedown', (event) => event.preventDefault())

suggestionList.addEventListener('click', (event) => {
  const item = event.target.closest('[role="option"]')
  if (item) chooseSuggestion(suggestions[Number(item.dataset.index)])
})

// ---------- Units ----------
const unitInputs = form.querySelectorAll('input[name="units"]')

function applyUnits(units) {
  for (const input of unitInputs) input.checked = input.value === units
  setUnits(units)
}

form.addEventListener('change', (event) => {
  if (event.target.name !== 'units') return
  const units = event.target.value
  applyUnits(units)
  saveUnits(units)
  status.textContent = `Units changed to ${UNITS[units].name}, wind in ${UNITS[units].wind}.`
})

// ---------- Start ----------
applyUnits(loadUnits())

// Bring back the city from the last visit. The place is already known, so no search by name is needed.
const lastPlace = loadPlace()
if (lastPlace) runSearch(lastPlace, placeName(lastPlace))