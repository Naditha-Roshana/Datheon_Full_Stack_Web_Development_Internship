import './style.css'
import { WeatherError, searchWeather } from './api.js'

// ---------- Page elements ----------
const form = document.querySelector('#search-form')
const cityInput = document.querySelector('#city')
const searchButton = form.querySelector('.btn')
const searchError = document.querySelector('#search-error')
const status = document.querySelector('#status')
const output = document.querySelector('#output')
const errorTitle = document.querySelector('#error-title')
const errorText = document.querySelector('#error-text')
const resultTitle = document.querySelector('#result-title')
const resultText = document.querySelector('#result-text')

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
  showPanel('state-error')
}

// TEMPORARY (Stage 3): proves the data arrived. Stage 4 replaces this with the real weather card.
function showResult({ place, current, forecast }) {
  const placeName = `${place.name}, ${place.country}`
  const summary = `${Math.round(current.main.temp)}°C, ${current.weather[0].description}`

  resultTitle.textContent = placeName
  resultText.textContent = `Right now: ${summary}. Forecast entries received: ${forecast.list.length}.`
  status.textContent = `Showing weather for ${placeName}. ${summary}.`
  showPanel('state-result')
}

// ---------- Searching ----------
form.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (busy) return

  const city = cityInput.value.trim().replace(/\s+/g, ' ')
  if (!city) {
    showSearchError('Please enter a city name.')
    return
  }

  clearSearchError()
  setBusy(true)
  showPanel('state-loading')
  status.textContent = `Loading weather for ${city}...`

  try {
    showResult(await searchWeather(city))
  } catch (error) {
    showError(error)
  } finally {
    setBusy(false)
  }
})

cityInput.addEventListener('input', clearSearchError)