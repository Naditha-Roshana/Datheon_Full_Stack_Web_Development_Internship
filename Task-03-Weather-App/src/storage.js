// What the browser remembers between visits: the last city and the chosen units.
// Everything stays on this device (localStorage). Nothing is sent anywhere.

const PLACE_KEY = 'weather-telemetry:place'
const UNITS_KEY = 'weather-telemetry:units'

// Storage can be blocked (private windows, strict settings), so every call is wrapped.
function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Not remembered this time. The app works the same without it.
  }
}

export function loadUnits() {
  return read(UNITS_KEY) === 'imperial' ? 'imperial' : 'metric'
}

export function saveUnits(units) {
  write(UNITS_KEY, units)
}

const text = (value) => (typeof value === 'string' ? value.slice(0, 100) : '')

// Turns saved text back into a place, or null if anything looks wrong.
// Stored text can be edited by hand or damaged, so it is checked like any other input.
export function parsePlace(raw) {
  try {
    const place = JSON.parse(raw)
    const valid =
      typeof place?.name === 'string' &&
      place.name.trim() !== '' &&
      Number.isFinite(place.lat) &&
      Math.abs(place.lat) <= 90 &&
      Number.isFinite(place.lon) &&
      Math.abs(place.lon) <= 180
    if (!valid) return null

    return {
      name: text(place.name),
      country: text(place.country),
      countryName: text(place.countryName),
      state: text(place.state),
      lat: place.lat,
      lon: place.lon,
    }
  } catch {
    return null
  }
}

export function loadPlace() {
  const raw = read(PLACE_KEY)
  return raw ? parsePlace(raw) : null
}

export function savePlace(place) {
  write(PLACE_KEY, JSON.stringify(place))
}