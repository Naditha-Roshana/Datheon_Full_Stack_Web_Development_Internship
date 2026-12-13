const API_KEY = import.meta.env.VITE_OWM_API_KEY
const GEOCODING_URL = 'https://api.openweathermap.org/geo/1.0/direct'
const DATA_URL = 'https://api.openweathermap.org/data/2.5'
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
async function getJson(url, params) {
  let response
  try {
    const query = new URLSearchParams({ ...params, appid: API_KEY })
    response = await fetch(`${url}?${query}`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (error) {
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

// Step 1: turn a city name into coordinates. An empty list means the city does not exist.
async function findCity(name) {
  // "Paris, FR" -> "Paris,FR", the format the geocoding service expects
  const places = await getJson(GEOCODING_URL, { q: name.replace(/\s*,\s*/g, ','), limit: 1 })

  if (!Array.isArray(places) || places.length === 0) {
    throw new WeatherError('not-found', 'No city matches that name')
  }
  const { name: cityName, country, state, lat, lon } = places[0]
  return { name: cityName, country, state, lat, lon }
}

// Step 2: get the current weather and the 5-day forecast at the same time.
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
export async function searchWeather(cityName) {
  // Placeholder text copied from .env.example counts as "no key".
  if (!API_KEY || API_KEY.includes('_key_here')) {
    throw new WeatherError('missing-key', 'No API key is set')
  }

  const place = await findCity(cityName)
  const { current, forecast } = await getWeather(place)
  return { place, current, forecast }
}