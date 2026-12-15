// Rules that turn OpenWeather data into something to show.
// Nothing here touches the page, so every function can be tested on its own.

// Which icon and sky go with a weather report.
// OpenWeather condition ids: 2xx thunderstorm, 3xx drizzle, 5xx rain, 6xx snow,
// 7xx mist/fog/dust, 800 clear, 801-804 clouds. Its icon codes end in "d" (day) or "n" (night).
function conditionLook(id, night) {
  if (id >= 200 && id < 300) return { icon: 'storm', sky: 'storm' }
  if (id >= 300 && id < 600) return { icon: 'rain', sky: 'rain' }
  if (id >= 600 && id < 700) return { icon: 'snow', sky: 'snow' }
  if (id === 781) return { icon: 'alert', sky: 'storm' } // tornado
  if (id === 771) return { icon: 'storm', sky: 'storm' } // squall
  if (id >= 700 && id < 800) return { icon: 'mist', sky: 'mist' }
  if (id === 800) return { icon: night ? 'moon' : 'sun', sky: 'sunny' }
  if (id === 801 || id === 802) return { icon: night ? 'cloud-moon' : 'cloud-sun', sky: 'sunny' }
  return { icon: 'cloud', sky: 'cloudy' } // 803, 804 and anything we do not know
}

// How heavy rain, snow and thunderstorms are, from 1 (light) to 3 (heavy), using OpenWeather's own codes.
const HEAVY = new Set([202, 212, 221, 232, 502, 503, 504, 522, 531, 602, 622])
const LIGHT = new Set([200, 210, 230, 300, 301, 310, 311, 321, 500, 520, 600, 612, 615, 620])

function amountFor(id) {
  if (HEAVY.has(id)) return 3
  return LIGHT.has(id) ? 1 : 2
}

// The animated layers behind the weather card, back to front.
// "amount" is how many clouds there are, or how heavy the rain or snow is.
const layer = (type, amount = 1) => ({ type, amount })

function sceneFor(id, night) {
  if ((id >= 200 && id < 300) || id === 781) {
    return [layer('clouds', 3), layer('rain', id === 781 ? 3 : amountFor(id)), layer('lightning')]
  }
  if (id >= 300 && id < 600) return [layer('clouds', 2), layer('rain', amountFor(id))]
  if (id >= 600 && id < 700) return [layer('clouds', 2), layer('snow', amountFor(id))]
  if (id >= 700 && id < 800) return [layer('mist')]

  const sky = night ? layer('stars') : layer('sun')
  if (id === 800) return [sky]
  if (id === 801) return [sky, layer('clouds', 1)]
  if (id === 802) return [sky, layer('clouds', 2)]
  if (id === 803) return [layer('clouds', 3)]
  if (id === 804) return [layer('clouds', 4)]
  return [layer('clouds', 2)] // anything we do not know
}

// { icon: 'rain', sky: 'night', night: true, text: 'light rain', scene: [...] }
// At night the sky is always "night", whatever the weather.
export function describeCondition(current) {
  const { id, icon, description } = current.weather[0]
  const night = typeof icon === 'string' && icon.endsWith('n')
  const look = conditionLook(id, night)
  return {
    icon: look.icon,
    sky: night ? 'night' : look.sky,
    night,
    text: description ?? '',
    scene: sceneFor(id, night),
  }
}

// The city's own clock, for example "Sun 13 Dec, 21:53".
// OpenWeather gives the city's offset from UTC in seconds, so we shift "now" and read it as UTC.
const CLOCK = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

export function localTime(offsetSeconds, nowMs = Date.now()) {
  if (!Number.isFinite(offsetSeconds)) return ''
  const parts = Object.fromEntries(
    CLOCK.formatToParts(new Date(nowMs + offsetSeconds * 1000)).map((part) => [part.type, part.value]),
  )
  return `${parts.weekday} ${parts.day} ${parts.month}, ${parts.hour}:${parts.minute}`
}

// 0-360 degrees -> N, NE, E ...
export function windDirection(degrees) {
  if (!Number.isFinite(degrees)) return ''
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return points[Math.round((((degrees % 360) + 360) % 360) / 45) % 8]
}

// ---------- Units ----------
// OpenWeather is always asked for metric (°C, m/s). Imperial values are worked out here,
// so switching units needs no new request.
export const UNITS = {
  metric: { name: 'Celsius', temp: '°C', wind: 'm/s' },
  imperial: { name: 'Fahrenheit', temp: '°F', wind: 'mph' },
}

export const toTemp = (celsius, units) => (units === 'imperial' ? (celsius * 9) / 5 + 32 : celsius)
const toWind = (metersPerSecond, units) => (units === 'imperial' ? metersPerSecond * 2.236936 : metersPerSecond)

// The numbers shown on the card, as text. A missing value becomes a dash instead of "NaN".
export function readings(current, units = 'metric') {
  const { main = {}, wind = {} } = current
  const whole = (value) => (Number.isFinite(value) ? String(Math.round(value)) : '–')
  return {
    temp: whole(toTemp(main.temp, units)),
    feelsLike: whole(toTemp(main.feels_like, units)),
    humidity: whole(main.humidity),
    pressure: whole(main.pressure),
    wind: Number.isFinite(wind.speed) ? toWind(wind.speed, units).toFixed(1) : '–',
    windDirection: windDirection(wind.deg),
  }
}

// ---------- Place names ----------
const REGIONS = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null

// "Sri Lanka" from the suggestion list, or from the country code ("LK") when the visitor typed the city.
function countryName(place) {
  if (place.countryName) return place.countryName
  try {
    const name = REGIONS?.of(place.country)
    return name && name !== place.country ? name : ''
  } catch {
    return ''
  }
}

// "Colombo, LK" (the country code is blank for a few places, so leave empty parts out)
export function placeName(place) {
  return [place.name, place.country].filter(Boolean).join(', ')
}

// "Western Province, Sri Lanka" (skips empty parts and repeats such as Singapore, Singapore)
export function placeDetail(place) {
  const parts = [place.state, countryName(place)]
  return parts.filter((part, i) => part && part !== place.name && part !== parts[i - 1]).join(', ')
}

// ---------- 5-day forecast ----------
// OpenWeather sends one forecast every 3 hours (40 in total). We group them by the city's own calendar day.
const WEEKDAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' })

// If a day has fewer 3-hour forecasts than this left, it is nearly over, so we skip it.
// The big card already shows today, and this way all 5 cards are real days.
const MIN_SLOTS_TODAY = 4

// When a day has mixed weather, the most dangerous icon wins a tie.
const SEVERITY = ['storm', 'alert', 'snow', 'rain', 'mist', 'cloud', 'cloud-sun', 'sun']

// "2026-12-15" for a moment in time, read on the city's clock.
const dayKey = (seconds, offsetSeconds) => new Date((seconds + offsetSeconds) * 1000).toISOString().slice(0, 10)

// The key that appears most often in a Map of counts. On a tie, the one found first wins.
const mostCommon = (counts) => [...counts].sort((a, b) => b[1] - a[1])[0][0]

function summarizeDay(key, entries, isToday, current, units) {
  const temps = entries.map((entry) => entry.main.temp)
  if (isToday && Number.isFinite(current.main?.temp)) temps.push(current.main.temp) // the high can not be below right now

  // The day's icon is whichever condition shows up in most of its forecasts.
  const byIcon = new Map()
  for (const entry of entries) {
    const { id, description } = entry.weather[0]
    const icon = conditionLook(id, false).icon
    const group = byIcon.get(icon) ?? { count: 0, texts: new Map() }
    group.count += 1
    group.texts.set(description ?? '', (group.texts.get(description ?? '') ?? 0) + 1)
    byIcon.set(icon, group)
  }
  const [icon, group] = [...byIcon].sort(
    (a, b) => b[1].count - a[1].count || SEVERITY.indexOf(a[0]) - SEVERITY.indexOf(b[0]),
  )[0]

  const chance = Math.max(0, ...entries.map((entry) => (Number.isFinite(entry.pop) ? entry.pop : 0)))

  return {
    key,
    label: isToday ? 'Today' : WEEKDAY.format(new Date(`${key}T12:00:00Z`)),
    icon,
    text: mostCommon(group.texts),
    high: Math.round(toTemp(Math.max(...temps), units)),
    low: Math.round(toTemp(Math.min(...temps), units)),
    rainChance: Math.round(chance * 100), // chance of rain or snow, 0-100
  }
}

// Up to 5 days: [{ key: '2026-12-15', label: 'Tue', icon, text, high, low, rainChance }, ...]
export function summarizeForecast({ forecast, current, units = 'metric' }, nowMs = Date.now()) {
  const offset = [forecast.city?.timezone, current.timezone].find(Number.isFinite) ?? 0
  const today = dayKey(nowMs / 1000, offset)

  // Keep only complete entries, oldest first, grouped by day (a Map remembers the order it was filled in).
  const days = new Map()
  const valid = forecast.list
    .filter((e) => Number.isFinite(e?.dt) && Number.isFinite(e.main?.temp) && Number.isFinite(e.weather?.[0]?.id))
    .sort((a, b) => a.dt - b.dt)
  for (const entry of valid) {
    const key = dayKey(entry.dt, offset)
    days.set(key, [...(days.get(key) ?? []), entry])
  }

  return [...days]
    .filter(([key, entries]) => key !== today || entries.length >= MIN_SLOTS_TODAY)
    .slice(0, 5)
    .map(([key, entries]) => summarizeDay(key, entries, key === today, current, units))
}