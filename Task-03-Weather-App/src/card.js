import { describeCondition, localTime, placeDetail, placeName, readings } from './weather.js'
import { renderScene } from './scene.js'

const byId = (id) => document.getElementById(id)

const placeTitle = byId('place-name')
const placeMeta = byId('place-meta')
const icon = byId('current-icon').querySelector('use')
const tempValue = byId('temp-value')
const condition = byId('condition')

// The sky colours come from the data-sky attribute on <body>. See the "sky" rules in style.css.
export function setSky(sky) {
  document.body.dataset.sky = sky
}

// Shows one number with a small unit after it, for example 74 + "%".
function setMetric(id, value, unit) {
  const nodes = [value]
  if (value !== '–') {
    const small = document.createElement('span')
    small.textContent = unit
    nodes.push(small)
  }
  byId(id).replaceChildren(...nodes)
}

// Fills the weather card and changes the sky. Returns what a screen reader should hear.
export function renderCard({ place, current }) {
  const look = describeCondition(current)
  const values = readings(current)
  const name = placeName(place)

  placeTitle.textContent = name
  placeMeta.textContent = [placeDetail(place), localTime(current.timezone)].filter(Boolean).join(' · ')

  icon.setAttribute('href', `#i-${look.icon}`)
  tempValue.textContent = values.temp
  condition.textContent = look.text

  setMetric('m-humidity', values.humidity, '%')
  setMetric('m-wind', values.wind, `m/s ${values.windDirection}`.trim())
  setMetric('m-pressure', values.pressure, 'hPa')
  setMetric('m-feels', values.feelsLike, '°C')

  setSky(look.sky)
  renderScene(look.scene)
  return { name, summary: `${values.temp}°C, ${look.text}` }
}