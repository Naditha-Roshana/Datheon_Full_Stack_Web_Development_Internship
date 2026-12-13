const API_KEY = import.meta.env.VITE_OWM_API_KEY
const GEOCODING_URL = 'https://api.openweathermap.org/geo/1.0/direct'
const DATA_URL = 'https://api.openweathermap.org/data/2.5'
// Free city search by name. It matches the start of a name, so "Col" finds Colombo. No key needed.
const SUGGEST_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const TIMEOUT_MS = 10000

// An error with a "kind", so the page can show a clear message for each problem.
// Kinds: missing-key, invalid-key, not-found, rate-limit, timeout, network, server
export class WeatherError extends Error {
  constructor(kind, message) {
    super(message)
    this.name = 'WeatherError'
    this.kind = kind
  }
}

// Sends one request and returns its JSON, or throws a WeatherError.
// options.signal lets the page cancel a request. options.withKey is false for services that need no key.
async function getJson(url, params, { signal, withKey = true } = {}) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)

  let response
  try {
    const query = new URLSearchParams(withKey ? { ...params, appid: API_KEY } : params)
    response = await fetch(`${url}?${query}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (error) {
    // The page cancelled this request on purpose, so pass that on unchanged.
    if (error.name === 'AbortError') throw error
    if (error.name === 'TimeoutError') throw new WeatherError('timeout', 'The request took too long')
    throw new WeatherError('network', 'The weather service could not be reached')
  }

  if (!response.ok) {
    if (response.status === 401) throw new WeatherError('invalid-key', 'The API key was rejected')
    if (response.status === 404) throw new WeatherError('not-found', 'Nothing was found')
    if (response.status === 429) throw new WeatherError('rate-limit', 'Too many requests')
    throw new WeatherError('server', `The weather service answered with status ${response.status}`)
  }

  try {
    return await response.json()
  } catch {
    throw new WeatherError('server', 'The weather service sent an unreadable answer')
  }
}

// Used when the visitor types a name and presses Search without choosing a suggestion.
// An empty list means the city does not exist.
async function findCity(name) {
  // "Paris, FR" -> "Paris,FR", the format the geocoding service expects
  const places = await getJson(GEOCODING_URL, { q: name.replace(/\s*,\s*/g, ','), limit: 1 })

  if (!Array.isArray(places) || places.length === 0) {
    throw new WeatherError('not-found', 'No city matches that name')
  }
  const { name: cityName, country, state, lat, lon } = places[0]
  return { name: cityName, country, state, lat, lon }
}

// Suggestions while typing: up to 5 different places that start with the typed text.
// Each one is { name, country (code), countryName, state, lat, lon }.
export async function suggestCities(text, signal) {
  const data = await getJson(
    SUGGEST_URL,
    { name: text, count: 10, language: 'en', format: 'json' },
    { signal, withKey: false },
  )
  const results = Array.isArray(data?.results) ? data.results : []

  const seen = new Set()
  const places = []
  for (const item of results) {
    if (!item.name || !Number.isFinite(item.latitude) || !Number.isFinite(item.longitude)) continue

    // The service can list the same town twice, so keep only the first of each.
    const key = `${item.name}|${item.admin1 ?? ''}|${item.country_code ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)

    places.push({
      name: item.name,
      country: item.country_code ?? '',
      countryName: item.country ?? '',
      state: item.admin1 ?? '',
      lat: item.latitude,
      lon: item.longitude,
    })
    if (places.length === 5) break
  }
  return places
}

// Get the current weather and the 5-day forecast at the same time.
// Values always come back in metric units (°C, m/s, hPa).
async function getWeather({ lat, lon }) {
  const [current, forecast] = await Promise.all([
    getJson(`${DATA_URL}/weather`, { lat, lon, units: 'metric' }),
    getJson(`${DATA_URL}/forecast`, { lat, lon, units: 'metric' }),
  ])

  if (!current?.main || !current.weather?.[0] || !Array.isArray(forecast?.list)) {
    throw new WeatherError('server', 'The weather data was incomplete')
  }
  return { current, forecast }
}

// Everything the page needs for one search.
// "target" is typed text (we look the city up first) or a place chosen from the suggestions.
export async function searchWeather(target) {
  // Placeholder text copied from .env.example counts as "no key".
  if (!API_KEY || API_KEY.includes('_key_here')) {
    throw new WeatherError('missing-key', 'No API key is set')
  }

  const place = typeof target === 'string' ? await findCity(target) : target
  const { current, forecast } = await getWeather(place)
  return { place, current, forecast }
}