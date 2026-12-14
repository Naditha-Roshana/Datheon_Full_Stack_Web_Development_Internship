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

// The numbers shown on the card, as text. A missing value becomes a dash instead of "NaN".
export function readings(current) {
  const { main = {}, wind = {} } = current
  const whole = (value) => (Number.isFinite(value) ? String(Math.round(value)) : '–')
  return {
    temp: whole(main.temp),
    feelsLike: whole(main.feels_like),
    humidity: whole(main.humidity),
    pressure: whole(main.pressure),
    wind: Number.isFinite(wind.speed) ? wind.speed.toFixed(1) : '–',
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